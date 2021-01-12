import { Component } from '@angular/core';
import { NavController, NavParams, ViewController, Events } from 'ionic-angular';
import { ModalPage } from '../abstracts/modal';
import { AdminOrder } from '../../models/adminOrder';
import { AdminCustomer } from '../../models/adminCustomer';
import { LoadingProvider } from '../../providers/loading/loading';
import { AdminOrdersProvider } from '../../providers/adminOrders/adminOrders';

/**
 * Generated class for the ModalAddAdminCustomerPage page.
 *
 * See https://ionicframework.com/docs/components/#navigation for more info on
 * Ionic pages and navigation.
 */

@Component({
  selector: 'page-modal-add-admin-customer',
  templateUrl: 'modal-add-admin-customer.html',
})
export class ModalAddAdminCustomerPage extends ModalPage {
  adminOrder: AdminOrder;
  adminCustomer: AdminCustomer;

  constructor(public navCtrl: NavController, public navParams: NavParams,
    public viewCtrl: ViewController, public events: Events, public loadingProvider: LoadingProvider,
    public adminOrderProvider: AdminOrdersProvider) {
    super(viewCtrl, events)
    let adminOrder = this.navParams.get('adminOrder');
    if (adminOrder) this.adminCustomer = adminOrder.adminCustomer;
    this.adminOrder = adminOrder;
  }

  setCustomer(adminCustomer: AdminCustomer) {
    this.loadingProvider.dismiss();
    if (adminCustomer) {
      this.loadingProvider.present('guardando...');
      this.adminOrder.adminCustomer = adminCustomer;
      this.adminOrderProvider.updateCustomer(this.adminOrder).then(res => {
        this.viewCtrl.dismiss({ adminOrder: this.adminOrder });
        this.loadingProvider.dismiss();
      })
    }
  }

  dismiss() {
    this.viewCtrl.dismiss();
  }

}
