import { Injectable } from '@angular/core';
import { AngularFirestore, AngularFirestoreCollection } from 'angularfire2/firestore';
import { Events, ModalController } from 'ionic-angular';
import { Subscription } from 'rxjs';

import { userType } from '../../app/enums';
import { Print } from '../../models/print';
import { Sector } from '../../models/sector';
import { Store } from '../../models/store';
import { PRINT_ERROR } from '../errors';

import { GeneralProvider } from '../API/general/general';
import { ItemProvider } from '../item/item';
import { StoreProvider } from '../store/store';
import { ToastProvider } from '../toast/toast';
import { UserProvider } from '../user/user';

declare var JSPM: any;

@Injectable()
export class PrintProvider {        
    readonly LICENSE_URL = 'https://neodynamic.com/licenses/jspm/v3/menoo';
    readonly RETRY_DELAY = 30000; //30 seconds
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

    constructor(
        public afs: AngularFirestore, public storeProvider: StoreProvider, public events: Events,
        public generalProvider: GeneralProvider, public modalCtrl: ModalController, 
        public toastProvider: ToastProvider, public userProvider: UserProvider,
        public itemProvider: ItemProvider        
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
        if (this.activeSectors) {   
            if (!this.isPrinting && (!this.printSubscription || this.printSubscription.closed)) { 
                this.subscribeToPrint(); 
            }            
        } else {
            this.unsubscribeToPrint();
        }
    }

    unsubscribeToPrint() {        
        if (this.printSubscription) { this.printSubscription.unsubscribe(); }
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
                this.print();            
            }
        });
    }

    async jspmWSStart() {
        try {
            JSPM.JSPrintManager.license_url = this.LICENSE_URL;
            JSPM.JSPrintManager.auto_reconnect = true;
            await JSPM.JSPrintManager.start();
            if (JSPM.JSPrintManager.websocket_status == JSPM.WSStatus.Closed)
                throw('JSPrintManager (JSPM) is not installed or not running! Download JSPM Client App from https://neodynamic.com/downloads/jspm');
            else if (JSPM.JSPrintManager.websocket_status == JSPM.WSStatus.Blocked)
                throw('JSPM has blocked this website!');
            else if (JSPM.JSPrintManager.websocket_status !== JSPM.WSStatus.Open)
                throw('JSPM error');
        } catch(error) {
            throw (error)
        }
    }

    async print() {
        try {
            await this.jspmWSStart();
            this.isPrinting = true;
            this.hideErrorMsg();
            let ticketsToPrint = [];
            for (let index = 0; index < this.printItems.length; index++) {
                let ticket = this.printItems[index];
                let now =  this.generalProvider.getCalculatedTime().format('YYYY/MM/DD HH:mm');            
                if (ticket.printBefore < now) {
                    this.markAsExpired(ticket);
                } else if (!ticket.printed) {    
                    ticketsToPrint.push(ticket);
                }
            }          
            //convert html to images
            this.events.publish('imageToPrint', ticketsToPrint);  

            this.events.subscribe("printTicket", async tickets => {
                this.events.unsubscribe("printTicket");
                await this.printImages(tickets);                
                this.isPrinting = false;
                this.checkPrinting();
            });
        } catch(error) {
            console.log('Print error: ', error);
            this.showErrorMsg();            
            this.retryWithDelay();
        }               
    }

    async printImages(tickets) {                        
        for (let index = 0; index < tickets.length; index++) {
            const data = tickets[index];
            const printers = await this.getPrinters(data.ticket);
            
            for (let i = 0; i < printers.length; i++) {  
                const printerData = printers[i];    
                const cpj = new JSPM.ClientPrintJob();
                const myImageFile = new JSPM.PrintFile(data.image, JSPM.FileSourceType.URL, this.TICKET_FILENAME);

                for (let j = 0; j < printerData.copies; j++) { cpj.files.push(myImageFile); }
                cpj.clientPrinter = printerData.printer;
                await cpj.sendToClient();  //print ticket
            }
        }
        
        //update tickets
        for (let index = 0; index < tickets.length; index++) {
            await this.markAsPrinted(tickets[index].ticket);
        }
    }

    async getPrinters(ticket: Print) {
        let printers = [];
        let printedByItem = false;        

        if (ticket.itemId) {
            const item: any = await this.itemProvider.get(ticket.itemId);
            if (item.sectors) {
                printedByItem = true;
                item.sectors.forEach((sector: Sector) => {
                    printers.push({
                        printer: this.getPrinter(sector.printer),
                        copies: sector.copies
                    });
                });
            }
        } 
        
        if (!printedByItem) {
            this.activeSectors.forEach((sector: Sector) => {
                if (sector.printEvents.indexOf(ticket.ticketType) !== -1) { 
                    printers.push({
                        printer: this.getPrinter(sector.printer),
                        copies: sector.copies
                    });
                }
            });
        }

        return printers;
    }

    getPrinter(printer: string) {
        return printer !== this.DEFAULT_PRINTER ? 
            new JSPM.InstalledPrinter(printer) :
            new JSPM.DefaultPrinter();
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
        this.updateTicket(ticket);
    }    

    markAsExpired(ticket) {                    
        ticket.expired = true;
        this.updateTicket(ticket);
    }

    updateTicket(ticket) {
        return this.afs.doc('print/' + ticket.id).update(ticket);
    }
}

