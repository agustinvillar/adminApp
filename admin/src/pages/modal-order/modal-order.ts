import { Component } from '@angular/core';
import { NavController, ViewController, NavParams, AlertController } from 'ionic-angular';
import { OrderProvider } from "../../providers/order/order";
import { TableMovementsProvider } from "../../providers/tableMovements/tableMovements";
import { TakeAwayProvider } from "../../providers/takeAway/takeAway";
import { Order } from "../../models/order";
import { TableOpening } from "../../models/tableOpening";
import { TakeAwayOpening } from "../../models/takeAwayOpening";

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
   tableOpening: TableOpening;
   takeAwayOpening: TakeAwayOpening;

   constructor(public nav: NavController, public viewCtrl: ViewController, public navParams: NavParams,
     public alertCtrl: AlertController, public orderProvider: OrderProvider, public tableOpeningProvider: TableMovementsProvider, public taOpeningProvider: TakeAwayProvider) {
       this.order = navParams.get('order');
       this.closed=false;
       if(this.order.tableOpeningId && this.order.takeAwayHour=="Resto"){
         this.tableOpeningProvider.getTableOpeningFromOrder(this.order.tableOpeningId).subscribe(tOpening => {
           this. tableOpening = tOpening;
           if(tOpening.closed){
             this.closed = tOpening.closed;
           }
         });
       }else if(this.order.takeAwayHour!="Resto"){
          this.taOpeningProvider.getTaOpeningFromOrder(this.order.tableOpeningId).subscribe(tOpening => {
            this.takeAwayOpening = tOpening;
          });
       }
     }

     // dismiss modal
     dismiss() {
       this.viewCtrl.dismiss();
     }

     // change status to preparando
     serve() {
       this.orderProvider.updateStatus(this.order.id, 'preparando');
       this.dismiss();
     }

     // change status to servido
     complete() {
       this.orderProvider.updateStatus(this.order.id, 'servido');
       this.dismiss();
     }

     // cancel order
     cancel() {
       let alert = this.alertCtrl.create({
         message: 'Seguro de canelar la orden?',
         buttons: [
           {
             text: 'No',
             role: 'cancel',
             handler: () => {

             }
           },
           {
             text: 'Si',
             handler: () => {
               this.orderProvider.updateStatus(this.order.id, 'cancelado');
               this.dismiss();
             }
           }
         ]
       });
       alert.present();
     }
   }
