import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { AngularFirestore } from 'angularfire2/firestore';
import { Events, ModalController } from 'ionic-angular';
import firebase from 'firebase';
import { Subscription } from 'rxjs';
import { userType } from '../../app/enums';
import { Print } from '../../models/print';
import { Sector } from '../../models/sector';
import { Store } from '../../models/store';
import { GeneralProvider } from '../API/general/general';
import { CommonCodeProvider } from '../common-code/common-code';
import { API_URL, LICENCE_URL, URL_PDF } from '../constants';
import { PRINT_ERROR } from '../errors';
import { ItemProvider } from '../item/item';
import { LogProvider } from '../log/log';
import { StoreProvider } from '../store/store';
import { ToastProvider } from '../toast/toast';
import { UserProvider } from '../user/user';

declare var JSPM: any;

@Injectable()
export class PrintProvider {
    readonly LICENSE_URL = LICENCE_URL;
    readonly RETRY_DELAY = 10000; //10 seconds
    readonly DEFAULT_PRINTER = 'default';
    readonly TICKET_FILENAME = 'ticket.png';
    readonly printCollection ='preprint';
    store: Store;
    printSubscription: Subscription;
    storeSubscription: Subscription;
    errorMsgDisplayed: boolean = false;
    activeSectors: Sector[];
    printers: string[];
    constructor(
        private http: HttpClient, private logProvider: LogProvider,
        public afs: AngularFirestore, public storeProvider: StoreProvider, public events: Events,
        public generalProvider: GeneralProvider, public modalCtrl: ModalController,
        public toastProvider: ToastProvider, public userProvider: UserProvider,
        public itemProvider: ItemProvider, public commonProvider: CommonCodeProvider
    ) { }
    init() {
        const user = this.userProvider.getCurrentUser();
        if (user.isSuperUser || user.userType === userType.backoffice) return;
        this.store = this.storeProvider.getCurrent();
        this.storeSubscription = this.storeProvider.getStoreSubject().subscribe(store => {
            if (store) {
                this.store = store;
            }
            this.checkPrinting();
        });
    }
    checkPrinting() {
        this.activeSectors = this.storeProvider.getActiveSectors(this.store);
        if (this.activeSectors && this.activeSectors.length) {
            this.getDocuments().then((data) => {
                if (data.length > 0) {
                    this.jspmWSStart(data);
                }
            });
        }
    }
    unsubscribeToPrint() {
        if (this.printSubscription) {
            this.printSubscription.unsubscribe();
            this.printSubscription = null;
        }
    }
    getDocuments() {
        let order;
        let documents = [];
        let query = firebase.firestore()
            .collection(this.printCollection).where('printed', '==', false)
            .where('storeId', '==', this.store.id)
        return new Promise<Print[]>((resolve) => {
            query.limit(1).get().then(snapshot => {
                snapshot.forEach(doc => {
                    order = doc.data();
                    order.id = doc.id;
                    documents.push(order);
                });
                resolve(documents);
            });
        });
    }
    jspmWSStart(items: Print[]) {
        if (JSPM.JSPrintManager && JSPM.JSPrintManager.websocket_status === JSPM.WSStatus.Open) {
            return this.print(items);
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
                    this.print(items);
                }
            } catch (error) {
                this.printError(error);
            }
        }
    }
    async print(items: Print[]) {
        try {
            this.hideErrorMsg();
            for (let index = 0; index < items.length; index++) {
                let ticket = items[index];
                if (!ticket.printed) {
                    await this.printImage(ticket);  
                }
            }
        } catch (error) {
            this.printError(error);
        }
    }
    async printImage(ticket) {
        try {
            const response = await this.downloadTicket(ticket.printData);
            let ticketBase64 = response;
            const cpj = new JSPM.ClientPrintJob();
            const myImageFile = new JSPM.PrintFile(ticketBase64, JSPM.FileSourceType.Base64, this.TICKET_FILENAME);
            for (let j = 0; j < ticket.copies; j++) {
                cpj.files.push(myImageFile);
            }
            cpj.clientPrinter = this.getPrinter(ticket.printer);
            //print ticket
            await cpj.sendToClient();
            // mark as printed
            
            ticket.printed = true;
            ticket.printedAt = this.generalProvider.getCalculatedTime().format('YYYY/MM/DD HH:mm');
            await this.updateTicket(ticket);

        } catch (error) {
            this.printError(error);
        }
    }
    async printImages(tickets) {
        try {
            for (let index = 0; index < tickets.length; index++) {
                const data = tickets[index];
                const cpj = new JSPM.ClientPrintJob();
                const myImageFile = new JSPM.PrintFile(data.image, JSPM.FileSourceType.Base64, this.TICKET_FILENAME);
                for (let j = 0; j < data.ticket.copies; j++) {
                    cpj.files.push(myImageFile);
                }
                cpj.clientPrinter = this.getPrinter(data.ticket.printer);
                await cpj.sendToClient(); //print ticket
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
    }
    showErrorMsg() {
        if (!this.errorMsgDisplayed) {
            this.errorMsgDisplayed = true;
            this.toastProvider.show(PRINT_ERROR, 'top', true).onDidDismiss(() => {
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
        return this.updateTicket(ticket);
    }
    async updateTicket(ticket) {
        return this.afs.doc(`${this.printCollection}/${ticket.id}`).update(ticket);
    }
    printTest() {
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
            var myPdfFile = new JSPM.PrintFilePDF(URL_PDF, JSPM.FileSourceType.URL, 'myFileToPrint.pdf', 1);
            //add file to print job
            cpj.files.push(myPdfFile);
            //Send print job to printer!
            cpj.sendToClient();
        } catch (err) {
            console.error('Print error: ', err);
            this.commonProvider.showErrorMsg(err);
        }
    }
    private downloadTicket(urlTicket: string) {
        return new Promise<string>((resolve) => {
            const url = API_URL + 'api/print/ticket';
            const body = {
                url: urlTicket
            };
            const options = {
                headers: new HttpHeaders()
                    .append('Content-Type', 'application/json')
            };
            this.http.post<any>(url, body, options).subscribe(response => {
                return resolve(response.file);
            }, error => {
                this.logProvider.logErrors({
                    error: JSON.stringify(error),
                    function: 'downloadTicket',
                    module: 'adminApp',
                    page: 'Print Ticket'
                });
            })
        });
    }
}