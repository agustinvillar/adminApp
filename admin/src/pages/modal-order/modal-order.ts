import { Component } from '@angular/core';
import { ViewController, NavParams, Events } from 'ionic-angular';
import { TableMovementsProvider } from "../../providers/tableMovements/tableMovements";
import { Order } from "../../models/order";
import { AngularFirestore } from 'angularfire2/firestore';
import { TakeAwayOpening } from '../../models/takeAwayOpening';
import { TableOpening } from '../../models/tableOpening';
import { ModalPage } from '../abstracts/modal';
import * as Enums from '../../app/enums';
import { PageTypeInterface } from '../interfaces/pageType';

 @Component({
   selector: 'page-modal-order',
   templateUrl: 'modal-order.html',
 })
 export class ModalOrderPage extends ModalPage implements PageTypeInterface{
   order: Order;
   takeAwayOpening: Array<TakeAwayOpening>;
   tableOpening: Array<TableOpening>;
   closed: boolean;

   constructor(public viewCtrl: ViewController, public navParams: NavParams, public tableOpeningProvider: TableMovementsProvider,
    public afs: AngularFirestore, public events:Events) {
      super(viewCtrl, events)
       this.order = navParams.get('order');
       let subs = this.getCurrentTA(this.order.tableOpeningId).subscribe(res =>{
        subs.unsubscribe();
        this.takeAwayOpening = res;
      });
      let subs2 = this.getCurrentTableOpening(this.order.tableOpeningId).subscribe(res =>{
        subs2.unsubscribe();
        this.tableOpening = res;
      })
       this.closed=false;
       this.setClosedVariable();
     }

     setClosedVariable() {
      if (this.order.tableOpeningId && this.order.orderType == Enums.orderType.Mesa) {
        this.tableOpeningProvider.getIfTableOpeningFromOrder(this.order.tableOpeningId).then(res => {
          let tOpening: any = res;
          this.closed = tOpening.closed;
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
    getType() {
      return Enums.PageType.Modal
    }
   }
