import { Component } from '@angular/core';
import { NavController, NavParams, ViewController, Events, IonicPage } from 'ionic-angular';
import { ModalPage } from '../abstracts/modal';
import { AdminCustomer } from '../../models/adminCustomer';
import { LoadingProvider } from '../../providers/loading/loading';
import { AdminOrdersProvider } from '../../providers/adminOrders/adminOrders';

/**
 * Generated class for the ModalAddAdminCustomerPage page.
 *
 * See https://ionicframework.com/docs/components/#navigation for more info on
 * Ionic pages and navigation.
 */

 @IonicPage()
@Component({
  selector: 'page-modal-add-admin-customer',
  templateUrl: 'modal-add-admin-customer.html',
})
export class ModalAddAdminCustomerPage extends ModalPage {
  adminCustomer: AdminCustomer;

  constructor(public navCtrl: NavController, public navParams: NavParams,
    public viewCtrl: ViewController, public events: Events, public loadingProvider: LoadingProvider,
    public adminOrderProvider: AdminOrdersProvider) {
    super(viewCtrl, events)
    this.adminCustomer = this.navParams.get('adminCustomer');
  }

  setCustomer(adminCustomer: AdminCustomer) {
    this.loadingProvider.dismiss();
    this.adminCustomer = adminCustomer;
  }

  saveCustomer() {
    this.loadingProvider.present('guardando...');
    this.viewCtrl.dismiss({ adminCustomer: this.adminCustomer });
    this.loadingProvider.dismiss();
  }

  dismiss() {
    this.viewCtrl.dismiss();
  }

}
