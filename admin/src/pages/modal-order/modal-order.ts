import { Component } from '@angular/core';
import { ViewController, NavParams } from 'ionic-angular';
import { TableMovementsProvider } from "../../providers/tableMovements/tableMovements";
import { Order } from "../../models/order";
import { AngularFirestore } from 'angularfire2/firestore';
import { TakeAwayOpening } from '../../models/takeAwayOpening';
import { TableOpening } from '../../models/tableOpening';
import * as Enums from '../../app/enums';

 @Component({
   selector: 'page-modal-order',
   templateUrl: 'modal-order.html',
 })
 export class ModalOrderPage {
   order: Order;
   takeAwayOpening: Array<TakeAwayOpening>;
   tableOpening: Array<TableOpening>;
   closed: boolean;
   userUsername: string = "";

   constructor(public viewCtrl: ViewController, public navParams: NavParams, public tableOpeningProvider: TableMovementsProvider,
    public afs: AngularFirestore) {
       this.order = navParams.get('order');
       console.log(this.order);
       let subs = this.getCurrentTA(this.order.tableOpeningId).subscribe(res =>{
        subs.unsubscribe();
        this.takeAwayOpening = res;
        this.userUsername = res.pop().userName;
        console.log('ta', this.takeAwayOpening);
      });
      let subs2 = this.getCurrentTableOpening(this.order.tableOpeningId).subscribe(res =>{
        subs2.unsubscribe();
        this.tableOpening = res;
        if(this.userUsername == "")
          this.userUsername = res.pop().userName;
      })
       this.closed=false;
       this.setClosedVariable();
     }

     setClosedVariable() {
      if (this.order.tableOpeningId && this.order.orderType == Enums.orderType.Mesa) {
        this.tableOpeningProvider.getIfTableOpeningFromOrder(this.order.tableOpeningId).then(res => {
          let tOpening: any = res;
          this.closed = tOpening.closed;
          if(this.userUsername == "")
            this.userUsername = tOpening.userName;
        });
      }
    }

     getCurrentTA(tableOpeningId){
       return this.afs.collection<TakeAwayOpening>('takeAwayOpenings', ref=> ref.where('id', '==', tableOpeningId)).valueChanges();
     }

     getCurrentTableOpening(tableOpeningId){
       return this.afs.collection<TableOpening>('tableOpenings', ref=> ref.where('id', '==', tableOpeningId)).valueChanges();
     }
     // dismiss modal
     dismiss() {
       this.viewCtrl.dismiss();
     }

     addExtrasTotal(order: Order) {
      let total = 0;
      if (order.extras) { order.extras.forEach(extra => { total += Number(extra.price); }); }
      return total;
    }
   }
