import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { AngularFirestore } from 'angularfire2/firestore';
import firebase from 'firebase';
import { Events, ModalController } from 'ionic-angular';
import { Subscription } from 'rxjs';
import { hubConnection } from 'signalr-no-jquery';
import { userType } from '../../app/enums';
import { Print } from '../../models/print';
import { Sector } from '../../models/sector';
import { Store } from '../../models/store';
import { GeneralProvider } from '../API/general/general';
import { CommonCodeProvider } from '../common-code/common-code';
import { API_SIGNALR, API_URL, LICENCE_URL, URL_PDF } from '../constants';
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
    readonly printCollection = 'print';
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


    async init() {
        const user = this.userProvider.getCurrentUser();
        if (user.isSuperUser || user.userType === userType.backoffice) return;
        this.store = this.storeProvider.getCurrent();
        this.storeSubscription = this.storeProvider.getStoreSubject().subscribe(store => {
            if (store) {
                this.store = store;
            }
            //this.checkPrinting();
        });
        // Signal R
        this.testConection();
    }


    /* Test Conection Function */
    async testConection(){
        const signalrConnection = hubConnection(API_SIGNALR, {
            logging : true
        });
        const hub = signalrConnection.createHubProxy('hubName');
        hub.on('recieveTicket', (ticket: string): void => {
            // handle your event here
            console.log(ticket);
        });
        signalrConnection.start()
        .done(() => {
            console.log('Now connected, connection ID = ' + signalrConnection.id);
        })
        .fail(() => {
            console.log('Could not entablish connection with Hub');
        });
    }

    async checkPrinting() {
        this.activeSectors = this.storeProvider.getActiveSectors(this.store);
        if (this.activeSectors && this.activeSectors.length) {
            this.getDocuments().then((data) => {
                if (data.length > 0) {
                    this.removeTicket(data[0]);
                    this.jspmWSStart(data[0]);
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

    async getDocuments() {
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

    async jspmWSStart(ticket: Print) {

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
                    if (!ticket.printed) {
                        this.printImage(ticket);
                    }
                }
            } catch (error) {
                this.printError(error);
            }
        }
    }

    async printImage(ticket: Print) {
        try {
            let response = await this.downloadTicket(ticket.printData);
            if (response) {
                const cpj = new JSPM.ClientPrintJob();
                const myImageFile = new JSPM.PrintFile(response, JSPM.FileSourceType.Base64, this.TICKET_FILENAME);
                for (let j = 0; j < ticket.copies; j++) {
                    cpj.files.push(myImageFile);
                }
                cpj.clientPrinter = this.getPrinter(ticket.printer);
                //print ticket
                cpj.sendToClient();
            }

        } catch (error) {
            this.printError(error);
        }
    }

    getPrinter(printer: string) {
        return printer !== this.DEFAULT_PRINTER ? new JSPM.InstalledPrinter(printer) : new JSPM.DefaultPrinter();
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

    async removeTicket(ticket) {
        return this.afs.doc(`${this.printCollection}/${ticket.id}`).delete()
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

