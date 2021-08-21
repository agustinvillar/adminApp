import { Component } from '@angular/core';
import { NavController, NavParams, ViewController, Events, IonicPage } from 'ionic-angular';
import Swal from 'sweetalert2';

import { DiscountType } from '../../app/enums';
import { AdminOrder } from '../../models/adminOrder';
import { Store } from '../../models/store';

import { StoreProvider } from '../../providers/store/store';
import { AdminOrdersProvider } from '../../providers/adminOrders/adminOrders';
import { LoadingProvider } from '../../providers/loading/loading';
import { LogProvider } from '../../providers/log/log';
import { CommonCodeProvider } from '../../providers/common-code/common-code';
import { AdminPayment } from '../../models/adminPayment';

@IonicPage()
@Component({
  selector: 'page-adminOrderPay',
  templateUrl: 'adminOrderPay.html',
})
export class AdminOrderPayPage {
  order: AdminOrder;
  store: Store;
  payment:AdminPayment;


  constructor(
    public navCtrl: NavController, public navParams: NavParams, public viewCtrl: ViewController,
    public events: Events, private storeProvider: StoreProvider, public loadingProvider: LoadingProvider,
  ) {
  
  }

  ionViewDidLoad() {
    this.store = this.storeProvider.getCurrent();
  }


  ionViewWillEnter() {
    this.order = this.navParams.get('order');
    this.payment =  this.order.payment;
  }

  paymentConfirmed(event) {
    this.viewCtrl.dismiss({ 'closeModal': true });
  }

  dismiss() {
    this.viewCtrl.dismiss();
  }
}
