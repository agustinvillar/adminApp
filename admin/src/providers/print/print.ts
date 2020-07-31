import { Injectable } from '@angular/core';
import { AngularFirestore, AngularFirestoreCollection } from 'angularfire2/firestore';
import { Print } from '../../models/print';
import { Store } from '../../models/store';
import { StoreProvider } from '../store/store';
import { Subscription } from 'rxjs';
import { GeneralProvider } from '../API/general/general';
import { Events, ModalController } from 'ionic-angular';
import { ModalPrint } from '../../pages/modalPrint/modalPrint';
declare var JSPM: any;

@Injectable()
export class PrintProvider {        
    readonly RETRY_DELAY = 30000; //30 seconds

    printCollection: AngularFirestoreCollection<Print>;
    printItems: Array<Print> = [];
    store: Store;
    printSubscription: Subscription;
    isPrinting: boolean = false;

    constructor(
        public afs: AngularFirestore, public storeProvider: StoreProvider, public events: Events,
        public generalProvider: GeneralProvider, public modalCtrl: ModalController
    ) { }

    init() { 
        this.store = this.storeProvider.getCurrent();        

        this.printCollection = this.afs.collection<Print>(
            'print', 
            ref => ref.where('storeId', '==', this.store.id)
                .where('printed', '==', false)
        );
        this.checkPrinting();        
        this.events.subscribe('StoreUpdated', store => {
            this.store = store;
            this.checkPrinting();
        });
    }

    checkPrinting() {
        if (this.store.allowPrinting) { 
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

    jspmWSStatus() {
        JSPM.JSPrintManager.auto_reconnect = true;
        JSPM.JSPrintManager.start();
        if (JSPM.JSPrintManager.websocket_status == JSPM.WSStatus.Open)
            return true;
        else if (JSPM.JSPrintManager.websocket_status == JSPM.WSStatus.Closed) {
            alert('JSPrintManager (JSPM) is not installed or not running! Download JSPM Client App from https://neodynamic.com/downloads/jspm');
            return false;
        }
        else if (JSPM.JSPrintManager.websocket_status == JSPM.WSStatus.Blocked) {
            alert('JSPM has blocked this website!');
            return false;
        }
    }

    async print() {
        if (this.jspmWSStatus()) {   
            this.isPrinting = true;
            for (let index = 0; index < this.printItems.length; index++) {
                let ticket = this.printItems[index];
                if (!ticket.printed) {
                    var cpj = new JSPM.ClientPrintJob();
                    cpj.clientPrinter = new JSPM.DefaultPrinter();

                    let printModal = this.modalCtrl.create(
                        ModalPrint, 
                        { ticket: ticket }, 
                        { cssClass: 'hidden-modal' }
                    );
                    printModal.present();

                    printModal.onDidDismiss(data => {
                        //Set content to print... 
                        var myImageFile = new JSPM.PrintFile(data.ticketImg, JSPM.FileSourceType.URL, 'ticket.png', 1);
                        //add file to print job
                        cpj.files.push(myImageFile/*, myTextFile*/);        
                        //Send print job to printer!
                        cpj.sendToClient();                        
                    });
                    
                    ticket.printed = true;
                    ticket.printedAt = this.generalProvider.getCalculatedTime().format('YYYY-MM-DD HH:mm');
                    await this.updateTicket(ticket);
                }
            }
            this.isPrinting = false;
            this.checkPrinting();
        } else {
            this.retryWithDelay();
        }
        
    }

    retryWithDelay() {
        setTimeout(() => { this.checkPrinting(); }, this.RETRY_DELAY);
    }

    updateTicket(ticket) {
        return this.afs.doc('print/' + ticket.id).update(ticket);
    }

    ionViewDidLeave() {
        this.unsubscribeToPrint();
    }
}

