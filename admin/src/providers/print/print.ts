import { Injectable } from '@angular/core';
import { AngularFirestore, AngularFirestoreCollection } from 'angularfire2/firestore';
import { Print } from '../../models/print';
import { Store } from '../../models/store';
import { StoreProvider } from '../store/store';
import { Subscription } from 'rxjs';
import { GeneralProvider } from '../API/general/general';
import { Events, ModalController } from 'ionic-angular';
import { ModalPrint } from '../../pages/modalPrint/modalPrint';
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
        this.store = this.storeProvider.getCurrent();
        this.printCollection = this.afs.collection<Print>(
            'print', 
            ref => ref.where('storeId', '==', this.store.id)
                .where('printed', '==', false)
                .where('expired', '==', false)
        );
console.log('PRINT: init')
        this.storeSubscription = this.storeProvider.getStoreSubject().subscribe(store => {
            if (store) this.store = store;
            this.checkPrinting();
        });      
    }

    checkPrinting() {
console.log('PRINT: checkPrinting', this.store.allowPrinting) 
        if (this.store.allowPrinting) {   
console.log('PRINT: checkPrinting 2', this.isPrinting, this.printSubscription)           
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
console.log('PRINT: subscribeToPrint') 
        this.printSubscription = this.printCollection.snapshotChanges().map(actions => {
            return actions.map(a => {
                const data = a.payload.doc.data() as Print;
                const id = a.payload.doc.id;
                return { id, ...data };
            });
        }).subscribe(docs => {
            this.printItems = docs;
console.log('PRINT: printItems', docs) 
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
console.log('PRINT: print()')             
            await this.jspmWSStart();
console.log('PRINT: isPrinting', this.printItems)                 
            this.isPrinting = true;
            this.hideErrorMsg();
            for (let index = 0; index < this.printItems.length; index++) {
                let ticket = this.printItems[index];
                let now =  this.generalProvider.getCalculatedTime().format('YYYY/MM/DD HH:mm');            
                if (ticket.printBefore < now) {
                    this.markAsExpired(ticket);
                } else if (!ticket.printed) {
                    var cpj = new JSPM.ClientPrintJob();
                    cpj.clientPrinter = new JSPM.DefaultPrinter();

                    //convert html to image
                    let printModal = this.modalCtrl.create(
                        ModalPrint, 
                        { ticket: ticket }, 
                        { cssClass: 'hidden-modal' }
                    );
                    printModal.present();
                    await new Promise((resolve) => {
                        printModal.onDidDismiss(data => {
                            //Set content to print... 
                            var myImageFile = new JSPM.PrintFile(data.ticketImg, JSPM.FileSourceType.URL, 'ticket.png', 1);
                            myImageFile.marginTop = 0;
                            //Send print job to printer!
                            cpj.files.push(myImageFile);        
                            cpj.sendToClient();        
                            resolve();
                        });
                    });

                    //update ticket
                    await this.markAsPrinted(ticket);
                }
            }
            this.isPrinting = false;
            this.checkPrinting();
        } catch(error) {
            console.log('Print error: ', error);
            this.showErrorMsg();
            this.isPrinting = false;
            this.retryWithDelay();
        }               
    }

    retryWithDelay() {
        setTimeout(() => { 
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

