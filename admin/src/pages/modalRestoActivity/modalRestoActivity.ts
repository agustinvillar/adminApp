import { Component } from '@angular/core';
import { NavController, ViewController, NavParams, AlertController } from 'ionic-angular';
import { TableMovementsProvider } from "../../providers/tableMovements/tableMovements";
import { TableOpening } from "../../models/tableOpening";
import { OrderPage } from '../order/order';
import {OrderProvider} from '../../providers/order/order';


/*
 Generated class for the LoginPage page.

 See http://ionicframework.com/docs/v2/components/#navigation for more info on
 Ionic pages and navigation.
 */
@Component({
  selector: 'page-modalRestoActivity',
  templateUrl: 'modalRestoActivity.html',
})
export class ModalRestoActivityPage {
  tableOpening: TableOpening;
  timeInTable = "01:25";

  constructor(public nav: NavController, public viewCtrl: ViewController, public navParams: NavParams,
              public alertCtrl: AlertController, public tableMovementsProvider: TableMovementsProvider,public orderProvider: OrderProvider) {
    this.tableOpening = navParams.get('tableOpening');
    console.log("MI TABLE OPENING ",this.tableOpening);
    orderProvider.getOrdersForTable(this.tableOpening).subscribe(orders => {
      this.tableOpening.orders = orders;
    });
    console.log("MI TABLE OPENING ORDERS UPDATED  ",this.tableOpening.orders);
  }

  // dismiss modal
  dismiss() {
    this.viewCtrl.dismiss();
  }

  sendWaiter(){
    this.tableOpening.waiterNeeded = false;
    let alert = this.alertCtrl.create({
      title: 'Mesa Atendida',
      subTitle: 'Mozo enviado a mesa',
      buttons: [
        {
          text: 'OK',
          handler: data => {
          }
        }
      ]
    });
    alert.present();
  }

  goToOrders(order){
      console.log("estoy en actividad y mi orden id es ",order );
    let data = {  'goToOrders': true, 'order': order};
    this.viewCtrl.dismiss(data);
  }

}
