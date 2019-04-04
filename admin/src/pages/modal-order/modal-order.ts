import { Component } from '@angular/core';
import { NavController, ViewController, NavParams, AlertController } from 'ionic-angular';
import { OrderProvider } from "../../providers/order/order";
import { TakeAwayOpeningProvider } from "../../providers/takeAway/takeAway";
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
  takeAwayDate: string;
  takeAwayExtras: Array<Extra>;
  takeAwayTotal: string;

  constructor(public nav: NavController, public viewCtrl: ViewController, public navParams: NavParams,
              public alertCtrl: AlertController, public orderProvider: OrderProvider, public takeAwayOpeningProvider: TakeAwayOpeningProvider) {
    this.order = navParams.get('order');
    this.takeAwayDate = moment(this.order.takeAwayHour).format("HH:mm");
    console.log(this.order.tableOpeningId);
    takeAwayOpeningProvider.getExtras(this.order.tableOpeningId).then(result => {
      this.takeAwayExtras = result;
    });
    takeAwayOpeningProvider.getTotalToPay(this.order.tableOpeningId).then(result => {
      this.takeAwayTotal = result;
    });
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
