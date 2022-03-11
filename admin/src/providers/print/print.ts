import { Injectable } from '@angular/core';
import { AngularFirestore } from 'angularfire2/firestore';
import { Events, ModalController } from 'ionic-angular';
import { Subscription } from 'rxjs';
import { Connection, hubConnection } from 'signalr-no-jquery';
import { userType } from '../../app/enums';
import { Sector } from '../../models/sector';
import { Store } from '../../models/store';
import { GeneralProvider } from '../API/general/general';
import { CommonCodeProvider } from '../common-code/common-code';
import { API_SIGNALR, LICENCE_URL, URL_PDF } from '../constants';
import { PRINT_ERROR } from '../errors';
import { ItemProvider } from '../item/item';
import { StoreProvider } from '../store/store';
import { ToastProvider } from '../toast/toast';
import { UserProvider } from '../user/user';

declare var JSPM: any;

@Injectable()
export class PrintProvider {
    readonly LICENSE_URL = LICENCE_URL;
    readonly DEFAULT_PRINTER = 'default';
    readonly TICKET_FILENAME = 'ticket.png';
    readonly RETRY_CONNECTION = 5000;
    store: Store;
    storeSubscription: Subscription;
    errorMsgDisplayed: boolean = false;
    activeSectors: Sector[];
    printers: string[];
   
    constructor(
        public afs: AngularFirestore, public storeProvider: StoreProvider, public events: Events,
        public generalProvider: GeneralProvider, public modalCtrl: ModalController,
        public toastProvider: ToastProvider, public userProvider: UserProvider,
        public itemProvider: ItemProvider, public commonProvider: CommonCodeProvider
    ) { }    


    async init() {      
        this.store = this.storeProvider.getCurrent();
        this.activeSectors = this.storeProvider.getActiveSectors(this.store);
        this.storeSubscription = this.storeProvider.getStoreSubject().subscribe(store => {
            if (store) {
                this.store = store;
            }
        });
    }

    /**
     * Verifica si hay algún ticket a ser impreso.
     */
    async checkPrinting() {
        const user = this.userProvider.getCurrentUser();
        if (user.isSuperUser || user.userType === userType.backoffice) 
        {
            return;
        }
        if (this.activeSectors && this.activeSectors.length > 0) {
            this.runJSPMPrintManager();
            this.processTicket();
        }
    }

    /**
     * Recepción del ticket de impresión.
     */
    async processTicket(){
        const signalrConnection = hubConnection(API_SIGNALR, {
            logging : true
        });
        const hub = signalrConnection.createHubProxy('printHub');
        hub.on('recieveTicket', async (ticket: string, copies: number, sector: string): Promise<void> => {
            await this.printTicket(ticket, copies, sector);
        });
        this.initSignalR(signalrConnection, hub);
        signalrConnection.disconnected(() => {
            setTimeout(() => {
               this.initSignalR(signalrConnection, hub);
            }, this.RETRY_CONNECTION)
        });
    }

    hideErrorMsg() {
        this.toastProvider.dismiss();
    }

    getPrinter(printer: string) {
        return printer !== this.DEFAULT_PRINTER ? new JSPM.InstalledPrinter(printer) : new JSPM.DefaultPrinter();
    }

    showErrorMsg() {
        if (!this.errorMsgDisplayed) {
            this.errorMsgDisplayed = true;
            this.toastProvider.show(PRINT_ERROR, 'top', true).onDidDismiss(() => {
                this.errorMsgDisplayed = false;
            })
        }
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

    private cleanPrintFiles(printObject: any)
    {
        printObject.files.splice(0, printObject.files.length)
    } 

    /**
     * Inicializa la escucha de eventos por SignalR
     * @param signalrConnection Conexión del URL de negociado de la comunicación.
     * @param hubProxy Nombre del hub de escucha.
     */
    private initSignalR(signalrConnection : Connection, hubProxy)
    {
        signalrConnection.start()
        .done(() => {
            console.log('Connected, connection id = ' + signalrConnection.id);
            hubProxy.invoke('subscribe', this.store.id, signalrConnection.id);
        }).
        fail(() => {
            console.log('Could not entablish connection with printer system.')
        })
    }

    private async printTicket(ticket: string, copies: number, printer: string) {
        if (JSPM.JSPrintManager && JSPM.JSPrintManager.websocket_status === JSPM.WSStatus.Open) {
            let cpj = new JSPM.ClientPrintJob();
            let myImageFile = new JSPM.PrintFile(ticket, JSPM.FileSourceType.Base64, this.TICKET_FILENAME);
            for (let j = 0; j < copies; j++) {
                cpj.files.push(myImageFile);
            }
            cpj.clientPrinter = this.getPrinter(printer);
            cpj.sendToClient();
            this.cleanPrintFiles(cpj);
            return;
        }
    }

    private printError(error: any) {
        console.error('Print error: ' + error);
        this.showErrorMsg();
    }  
    
    /**
     * Abre el socket de JSPrint Manager para leer impresoras e imprimir tickets.
    */
    private async runJSPMPrintManager()
    {
        JSPM.JSPrintManager.license_url = this.LICENSE_URL;
        JSPM.JSPrintManager.auto_reconnect = true;
        await JSPM.JSPrintManager.start();
        JSPM.JSPrintManager.WS.onStatusChanged = () => {
            try {
                if (JSPM.JSPrintManager.websocket_status == JSPM.WSStatus.Closed)
                    throw ('JSPrintManager (JSPM) is not installed or not running! Download JSPM Client App from https://neodynamic.com/downloads/jspm');
                else if (JSPM.JSPrintManager.websocket_status == JSPM.WSStatus.Blocked)
                    throw ('JSPM has blocked this website!');
                else if (JSPM.JSPrintManager.websocket_status !== JSPM.WSStatus.Open)
                    throw ('JSPM error');
            } catch (error) {
                this.printError(error);
            }
        }
    }
}

