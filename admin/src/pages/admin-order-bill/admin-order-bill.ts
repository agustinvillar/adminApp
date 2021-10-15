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

@IonicPage()
@Component({
  selector: 'page-admin-order-bill',
  templateUrl: 'admin-order-bill.html',
})
export class AdminOrderBillPage {
  order: AdminOrder;
  store: Store;
  discounts: {
    name: string,
    type: DiscountType,
    number: number,
  }[];


  constructor(
    public navCtrl: NavController, public navParams: NavParams, public viewCtrl: ViewController,
    public events: Events, private adminOrdersProvider: AdminOrdersProvider,
    private storeProvider: StoreProvider, private logProvider: LogProvider,
    public loadingProvider: LoadingProvider, private commonProvider:CommonCodeProvider,
  ) {
    this.order = this.navParams.get('order');
    this.discounts = [];
  }

  ionViewDidLoad() {
    this.store = this.storeProvider.getCurrent();
  }

  async setDiscounts(discounts) {
    await this.loadingProvider.present('Guardando descuento...');
    try {
      this.order.discounts = discounts;
      this.discounts = this.commonProvider.cloneArray(discounts);
      await this.adminOrdersProvider.updateDiscounts(this.order);
    } catch (e) {
      this.errorSwal(e);
      this.logProvider.logAdminError("AdminOrderPayPage", "setDiscounts D532", e);
    }
    this.loadingProvider.dismiss();
  }

  paymentConfirmation() {
    Swal({ type: 'success', title: 'Factura realizada!' });
    this.viewCtrl.dismiss({ 'closeModal': true });
  }

  errorSwal(error: string) {
    return Swal({
      type: 'error',
      title: 'Error',
      text: error
    });
  }

  dismiss() {
    this.viewCtrl.dismiss();
  }
}
