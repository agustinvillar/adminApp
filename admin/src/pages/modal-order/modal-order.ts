import { Component } from '@angular/core';
import { ViewController, NavParams } from 'ionic-angular';
import { TableMovementsProvider } from "../../providers/tableMovements/tableMovements";
import { Order } from "../../models/order";
import * as moment from 'moment';
import { Extra } from '../../models/extra';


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
   closed: boolean;

   constructor(public viewCtrl: ViewController, public navParams: NavParams, public tableOpeningProvider: TableMovementsProvider) {
       this.order = navParams.get('order');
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

     // dismiss modal
     dismiss() {
       this.viewCtrl.dismiss();
     }
   }
