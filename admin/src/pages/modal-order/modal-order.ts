import { Component } from '@angular/core';
import { NavController, ViewController, NavParams, AlertController } from 'ionic-angular';
import { OrderProvider } from "../../providers/order/order";
import { TableMovementsProvider } from "../../providers/tableMovements/tableMovements";
import { Order } from "../../models/order";
import Swal from 'sweetalert2'
declare let swal: any;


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

   constructor(public nav: NavController, public viewCtrl: ViewController, public navParams: NavParams,
     public alertCtrl: AlertController, public orderProvider: OrderProvider, public tableOpeningProvider: TableMovementsProvider) {
       this.order = navParams.get('order');
       this.closed=false;
       this.setClosedVariable();
     }

     setClosedVariable(){
       if(this.order.tableOpeningId && this.order.takeAwayHour=="Resto"){
         this.tableOpeningProvider.getIfTableOpeningFromOrder(this.order.tableOpeningId).take(1).subscribe(tOpening => {
             this.closed = tOpening.closed;
             console.log("entro veces",tOpening.closed);
         });
       }
     }
     checkIfVariableClosedIsTrue(){
       this.setClosedVariable();
       if(this.closed){
         console.log("HERE I AM");
         return false;
       }else{
         return true;
       }
     }
     // dismiss modal
     dismiss() {
       this.viewCtrl.dismiss();
     }

     // change status to preparando
     serve() {
       if(!this.checkIfVariableClosedIsTrue()){
          this.orderProvider.updateStatus(this.order.id, 'preparando');
          this.dismiss();
       }
     }

     // change status to servido
     complete() {
       if(!this.checkIfVariableClosedIsTrue()){
         this.orderProvider.updateStatus(this.order.id, 'servido');
         this.dismiss();
       }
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
