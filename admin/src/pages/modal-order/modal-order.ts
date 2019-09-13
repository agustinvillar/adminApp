import { Component } from '@angular/core';
import { ViewController, NavParams } from 'ionic-angular';
import { TableMovementsProvider } from "../../providers/tableMovements/tableMovements";
import { Order } from "../../models/order";
import { AngularFirestore } from 'angularfire2/firestore';
import { TakeAwayOpening } from '../../models/takeAwayOpening';
import { TableOpening } from '../../models/tableOpening';


/*
 Generated class for the LoginPage page.

 See http://ionicframework.com/docs/v2/components/#navigation for more info on
 Ionic pages and navigation.
 */
 @Component({
   selector: 'page-modal-order',
   templateUrl: 'modal-order.html',
 })
 export class ModalOrderPage {
   order: Order;
   takeAwayOpening: Array<TakeAwayOpening>;
   tableOpening: Array<TableOpening>;
   closed: boolean;

   constructor(public viewCtrl: ViewController, public navParams: NavParams, public tableOpeningProvider: TableMovementsProvider,
    public afs: AngularFirestore) {
       this.order = navParams.get('order');
       this.getCurrentTA(this.order.tableOpeningId).subscribe(res =>{
        this.takeAwayOpening = res;
      });
      this.getCurrentTableOpening(this.order.tableOpeningId).subscribe(res =>{
        this.tableOpening = res;
      })
       this.closed=false;
       this.setClosedVariable();
     }

     setClosedVariable(){
       if(this.order.tableOpeningId && this.order.takeAwayHour=="Resto"){
         this.tableOpeningProvider.getIfTableOpeningFromOrder(this.order.tableOpeningId).take(1).subscribe(tOpening => {
             this.closed = tOpening.closed;
         });
       }
     }

     getCurrentTA(tableOpeningId){
       return this.afs.collection<TakeAwayOpening>('takeAwayOpenings', ref=> ref.where('id', '==', tableOpeningId)).snapshotChanges().map(actions =>{
         return actions.map(a => {
          const data = a.payload.doc.data() as TakeAwayOpening;
          const id = a.payload.doc.id;
          return {id, ...data};
         });
       });
     }

     getCurrentTableOpening(tableOpeningId){
       return this.afs.collection<TableOpening>('tableOpenings', ref=> ref.where('id', '==', tableOpeningId)).snapshotChanges().map(actions =>{
        return actions.map(a => {
          const data = a.payload.doc.data() as TableOpening;
          const id = a.payload.doc.id;
          return {id, ...data};
         });
       });
     }
     // dismiss modal
     dismiss() {
       this.viewCtrl.dismiss();
     }
   }
