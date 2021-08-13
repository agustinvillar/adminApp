import { Component } from '@angular/core';
import { IonicPage, NavController, NavParams } from 'ionic-angular';
import { CashMovement } from '../../models/cashMovement';
import { DeliveryBike } from '../../models/deliveryBike';

/**
 * Generated class for the CashRegisterDeliveryPage page.
 *
 * See https://ionicframework.com/docs/components/#navigation for more info on
 * Ionic pages and navigation.
 */

@IonicPage()
@Component({
  selector: 'page-cash-register-delivery',
  templateUrl: 'cash-register-delivery.html',
})
export class CashRegisterDeliveryPage {
  cash:{delivery:DeliveryBike, movements:Array<CashMovement>};
  title = "";

  constructor(public navCtrl: NavController, public navParams: NavParams) {
    this.cash = this.navParams.get('delivery');
    if(this.cash && this.cash.delivery) this.title = this.cash.delivery.name;
  }

  ionViewDidLoad() {
    console.log('ionViewDidLoad CashRegisterDeliveryPage');
  }

}
