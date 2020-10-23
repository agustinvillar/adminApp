import { Injectable } from '@angular/core';
import { AngularFirestore, AngularFirestoreCollection } from 'angularfire2/firestore';
import { Print } from '../../models/print';
import { Store } from '../../models/store';
import { StoreProvider } from '../store/store';
import { Subscription } from 'rxjs';
import { GeneralProvider } from '../API/general/general';
import { Events, ModalController } from 'ionic-angular';
import { ToastProvider } from '../../providers/toast/toast';
import { PRINT_ERROR } from '../../providers/errors';
declare var JSPM: any;

@Injectable()
export class PrintProvider {        
    readonly LICENSE_URL = 'https://neodynamic.com/licenses/jspm/v3/menoo';
    readonly RETRY_DELAY = 30000; //30 seconds

    printCollection: AngularFirestoreCollection<Print>;
    printItems: Array<Print> = [];
    store: Store;
    printSubscription: Subscription;
    storeSubscription: Subscription;
    isPrinting: boolean = false;
    errorMsgDisplayed: boolean = false;
    errorToast;

    constructor(
        public afs: AngularFirestore, public storeProvider: StoreProvider, public events: Events,
        public generalProvider: GeneralProvider, public modalCtrl: ModalController, public toastProvider: ToastProvider
    ) { }

    init() {  
        console.log(':::INIT PRINTING:::')  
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
        console.log(':::CHECK PRINTING:::')
        if (this.store.allowPrinting) {   
            console.log(':::SUBSCRIBE PRINT:::', !this.isPrinting, (!this.printSubscription || this.printSubscription.closed))
            if (!this.isPrinting && (!this.printSubscription || this.printSubscription.closed)) { 
                this.subscribeToPrint(); 
            }            
        } else {
            this.unsubscribeToPrint();
        }
    }

    unsubscribeToPrint() {
        console.log(':::UNSUBSCRIBE PRINT:::')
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
            console.log(':::DOCS TO PRINT::::',this.printItems.length)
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
            console.log(':::JS STARTED 1:::')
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
        console.log(':::PRINT START:::', this.printItems)
        try {
            await this.jspmWSStart();
            console.log(':::JS STARTED 2:::')
            this.isPrinting = true;
            this.hideErrorMsg();
            let ticketsToPrint = [];
            for (let index = 0; index < this.printItems.length; index++) {
                let ticket = this.printItems[index];
                let now =  this.generalProvider.getCalculatedTime().format('YYYY/MM/DD HH:mm');            
                if (ticket.printBefore < now) {
                    console.log(':::EXPIRED:::')
                    this.markAsExpired(ticket);
                } else if (!ticket.printed) {    
                    ticketsToPrint.push(ticket);
                }
            }          
            //convert html to images
            console.log(':::imageToPrint:::', ticketsToPrint)
            this.events.publish('imageToPrint', ticketsToPrint);  

            this.events.subscribe("printTicket", tickets => {
                console.log(':::printTicket:::', tickets)
                this.events.unsubscribe("printTicket");
                this.printImages(tickets);                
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
        console.log(':::printImages:::')
        var cpj = new JSPM.ClientPrintJob();        
        cpj.clientPrinter = this.getPrinter();

        tickets.forEach(data => {                    
            var myImageFile = new JSPM.PrintFile(data.image, JSPM.FileSourceType.URL, 'ticket.png', 1);            
            cpj.files.push(myImageFile);        
        });
        //Send print job to printer!
        console.log(':::sendToClient:::')
        cpj.sendToClient();   
        
        //update tickets
        for (let index = 0; index < tickets.length; index++) {
            const data = tickets[index];            
            await this.markAsPrinted(data.ticket);
        }
    }

    getPrinter() {
        return this.store.printer && this.store.printer !== 'default' ? 
            new JSPM.InstalledPrinter(this.store.printer) :
            new JSPM.DefaultPrinter();
    }

    retryWithDelay() {
        setTimeout(() => { 
            this.isPrinting = false;
            console.log(':::retryWithDelay:::')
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

    ionViewDidLeave() {
        this.unsubscribeToPrint();
        if (this.storeSubscription) { this.storeSubscription.unsubscribe() };
    }
}

