import { Injectable } from '@angular/core';
import { AngularFirestore, AngularFirestoreCollection } from 'angularfire2/firestore';
import { Events, ModalController } from 'ionic-angular';
import { Subscription } from 'rxjs';
import { userType } from '../../app/enums';
import { Print } from '../../models/print';
import { Reprint } from '../../models/reprint';
import { Sector } from '../../models/sector';
import { Store } from '../../models/store';
import { GeneralProvider } from '../API/general/general';
import { CommonCodeProvider } from '../common-code/common-code';
import { PRINT_ERROR } from '../errors';
import { ItemProvider } from '../item/item';
import { StoreProvider } from '../store/store';
import { ToastProvider } from '../toast/toast';
import { UserProvider } from '../user/user';



declare var JSPM: any;

@Injectable()
export class PrintProvider {
    readonly LICENSE_URL = 'https://neodynamic.com/licenses/jspm/v3/menoo';
    readonly RETRY_DELAY = 10000; //10 seconds
    readonly DEFAULT_PRINTER = 'default';
    readonly TICKET_FILENAME = 'ticket.png';

    printCollection: AngularFirestoreCollection<Print>;
    printItems: Array<Print> = [];
    store: Store;
    printSubscription: Subscription;
    storeSubscription: Subscription;
    isPrinting: boolean = false;
    errorMsgDisplayed: boolean = false;
    errorToast;
    activeSectors: Sector[];
    printers: string[];

    constructor(
        public afs: AngularFirestore, public storeProvider: StoreProvider, public events: Events,
        public generalProvider: GeneralProvider, public modalCtrl: ModalController,
        public toastProvider: ToastProvider, public userProvider: UserProvider,
        public itemProvider: ItemProvider,
        public commonProvider: CommonCodeProvider
    ) { }

    init() {
        const user = this.userProvider.getCurrentUser();
        if (user.isSuperUser || user.userType === userType.backoffice) return;

        this.store = this.storeProvider.getCurrent();
        this.printCollection = this.afs.collection<Print>(
            'print',
            ref => ref.where('storeId', '==', this.store.id)
                .where('printed', '==', false)
                .where('expired', '==', false)
        );
        this.storeSubscription = this.storeProvider.getStoreSubject().subscribe(store => {
            if (store) this.store = store;
            this.checkPrinting();
        });
    }

    checkPrinting() {
        this.activeSectors = this.storeProvider.getActiveSectors(this.store);

        if (this.activeSectors && this.activeSectors.length) {
            
            if (!this.isPrinting && (!this.printSubscription || this.printSubscription.closed)) {
                this.subscribeToPrint();
            }
        } else {
            this.unsubscribeToPrint();
        }
    }

    unsubscribeToPrint() {
        if (this.printSubscription) {
            this.printSubscription.unsubscribe();
            this.printSubscription = null;
        }
    }

    subscribeToPrint() {
        this.printSubscription = this.printCollection.snapshotChanges().map(actions => {
            return actions.map(a => {
                const data = a.payload.doc.data() as Print;
                const id = a.payload.doc.id;
                return { id, ...data };
            });
        }).subscribe(docs => {
            this.printItems = docs;
            if (this.printItems.length > 0) {
                this.unsubscribeToPrint();
                try {
                    this.startJspmWSAndPrintItems();
                } catch (error) {
                    this.printError(error);
                }
            }
        });
    }

    startJspmWSAndPrintItems() {
        this.jspmWSStart(() => {
            this.print();
        })
    }
    startJspmWSAndPrintInvoice(invoicePDF) {
        this.jspmWSStart(() => {
            this.printInvoice(invoicePDF);
        })
    }

    jspmWSStart(callback) {
        console.log(':::: jspmWSStart()')
        this.isPrinting = true;
        if (JSPM.JSPrintManager && JSPM.JSPrintManager.websocket_status === JSPM.WSStatus.Open) {
            console.log(':::: JSPM Already Open')
            return callback();
        }

        JSPM.JSPrintManager.license_url = this.LICENSE_URL;
        JSPM.JSPrintManager.auto_reconnect = true;
        JSPM.JSPrintManager.start();

        JSPM.JSPrintManager.WS.onStatusChanged = () => {
            try {
                if (JSPM.JSPrintManager.websocket_status == JSPM.WSStatus.Closed)
                    throw ('JSPrintManager (JSPM) is not installed or not running! Download JSPM Client App from https://neodynamic.com/downloads/jspm');
                else if (JSPM.JSPrintManager.websocket_status == JSPM.WSStatus.Blocked)
                    throw ('JSPM has blocked this website!');
                else if (JSPM.JSPrintManager.websocket_status !== JSPM.WSStatus.Open)
                    throw ('JSPM error');
                else {
                    this.print();
                }
            } catch (error) {
                this.printError(error);
            }
        }
    }


    async printInvoice(invoicePDF) {
        try {
            const cpj = new JSPM.ClientPrintJob();
            cpj.clientPrinter = this.getPrinter(this.DEFAULT_PRINTER);
            var myPdfFile = new JSPM.PrintFilePDF(invoicePDF, JSPM.FileSourceType.URL, 'myFileToPrint.pdf', 1);
            cpj.files.push(myPdfFile)
            await cpj.sendToClient();
            this.isPrinting = false;
        } catch (error) {
            this.printErrorNoRetry(error);
        }
    }

    async print() {
        try {
            this.hideErrorMsg();
            let ticketsToPrint = [];
            for (let index = 0; index < this.printItems.length; index++) {
                let ticket = this.printItems[index];
                let now = this.generalProvider.getCalculatedTime().format('YYYY/MM/DD HH:mm');
                if (ticket.printBefore < now) {
                    this.markAsExpired(ticket);
                } else if (!ticket.printed && await this.printerInstalled(ticket.printer)) {
                    ticketsToPrint.push(ticket);
                }
            }

            if (!ticketsToPrint.length) {
                this.retryWithDelay();
            } else {
                //convert html to images
                this.events.publish('imageToPrint', ticketsToPrint);

                this.events.subscribe("printTicket", async tickets => {
                    this.events.unsubscribe("printTicket");
                    await this.printImages(tickets);
                    this.isPrinting = false;
                    this.checkPrinting();
                });
            }
        } catch (error) {
            this.printError(error);
        }
    }

    async reprint(orderId) {
        try {
            await this.afs.collection<Reprint>('rePrint').add({ orderId: orderId });
        } catch (e) {
            throw (e);
        }
    }

    async printImages(tickets) {
        try {
            for (let index = 0; index < tickets.length; index++) {
                const data = tickets[index];

                const cpj = new JSPM.ClientPrintJob();
                const myImageFile = new JSPM.PrintFile(data.image, JSPM.FileSourceType.URL, this.TICKET_FILENAME);

                for (let j = 0; j < data.ticket.copies; j++) { cpj.files.push(myImageFile); }
                cpj.clientPrinter = this.getPrinter(data.ticket.printer);
                await cpj.sendToClient();  //print ticket
            }

            //update tickets
            for (let index = 0; index < tickets.length; index++) {
                await this.markAsPrinted(tickets[index].ticket);
            }
        } catch (error) {
            this.printError(error);
        }
    }

    getPrinter(printer: string) {
        return printer !== this.DEFAULT_PRINTER ?
            new JSPM.InstalledPrinter(printer) :
            new JSPM.DefaultPrinter();
    }

    async printerInstalled(printer: string) {
        this.printers = this.printers || await JSPM.JSPrintManager.getPrinters();

        if (printer === this.DEFAULT_PRINTER && this.printers.length) return true;
        if (this.printers.indexOf(printer) !== -1) return true;
        return false;
    }

    printError(error) {
        console.error('Print error: ', error);
        this.showErrorMsg();
        if (this.printCollection) this.retryWithDelay();
    }

    printErrorNoRetry(error) {
        console.log('Print error: ', error);
        this.showErrorMsg();
    }

    retryWithDelay() {
        setTimeout(() => {
            this.isPrinting = false;
            this.unsubscribeToPrint();
            this.checkPrinting();
        }, this.RETRY_DELAY);
    }

    showErrorMsg() {
        if (!this.errorMsgDisplayed) {
            this.errorMsgDisplayed = true;
            this.errorToast = this.toastProvider.show(PRINT_ERROR, 'top', true).onDidDismiss(() => {
                this.errorMsgDisplayed = false;
            })
        }
    }

    hideErrorMsg() {
        this.toastProvider.dismiss();
    }

    markAsPrinted(ticket) {
        ticket.printed = true;
        ticket.printedAt = this.generalProvider.getCalculatedTime().format('YYYY/MM/DD HH:mm');
        return this.updateTicket(ticket);
    }

    markAsExpired(ticket) {
        ticket.expired = true;
        return this.updateTicket(ticket);
    }

    updateTicket(ticket) {
        return this.afs.doc('print/' + ticket.id).update(ticket);
    }

    printTest() {

        this.isPrinting = true;
        if (JSPM.JSPrintManager && JSPM.JSPrintManager.websocket_status === JSPM.WSStatus.Open) {
            return this.printPdf();
        }

        JSPM.JSPrintManager.license_url = this.LICENSE_URL;
        JSPM.JSPrintManager.auto_reconnect = true;
        JSPM.JSPrintManager.start();
   

        JSPM.JSPrintManager.WS.onStatusChanged = () => {
            try {
         
                if (JSPM.JSPrintManager.websocket_status == JSPM.WSStatus.Closed)
                    throw ('JSPrintManager (JSPM) is not installed or not running! Download JSPM Client App from https://neodynamic.com/downloads/jspm');
                else if (JSPM.JSPrintManager.websocket_status == JSPM.WSStatus.Blocked)
                    throw ('JSPM has blocked this website!');
                else if (JSPM.JSPrintManager.websocket_status !== JSPM.WSStatus.Open)
                    throw ('JSPM error');
                else {

                    this.printPdf();
                }
            } catch (error) {
                this.printError(error);
            }
        }
    }

    printPdf() {
        try {
            var cpj = new JSPM.ClientPrintJob();
            //Set Printer type (Refer to the help, there many of them!)
            cpj.clientPrinter = this.getPrinter(this.DEFAULT_PRINTER);
            //Set content to print... in this sample, a pdf file
            var myPdfFile = new JSPM.PrintFilePDF('https://www.factura-e.com.uy/EFactura/tcpdf/cfe.php?idComercio=627&tipoCFE=111&mostrarEnWeb=1&enviarMail=0&serieCFE=SH&nroCFE=153&precioTotal=136.12&digitosSeis=I3FcAU&tipoFormato=1', JSPM.FileSourceType.URL, 'myFileToPrint.pdf', 1);
            //add file to print job
            cpj.files.push(myPdfFile);

            //Send print job to printer!
            cpj.sendToClient();
        } catch (err) {
            console.error('Print error: ', err);
            this.commonProvider.showErrorMsg(err);
        }

    }
}

