import { Component } from '@angular/core';
import { NavController, NavParams, ViewController, Events, ModalController } from 'ionic-angular';
import { ModalPage } from '../abstracts/modal';
import { AdminOrder } from '../../models/adminOrder';
import { Store } from '../../models/store';
import { LoadingProvider } from '../../providers/loading/loading';
import { ModalAddAdminCustomerPage } from '../modal-add-admin-customer/modal-add-admin-customer';
import { AdminTableOrder } from '../../models/adminTableOrder';
import { CartItem } from '../../models/cart-item';
import { DiscountType } from '../../app/enums';
import { ModalDiscountsPage } from '../modal-discounts/modal-discounts';
import { CommonCodeProvider } from '../../providers/common-code/common-code';
import { AdminCustomer } from '../../models/adminCustomer';

/**
 * Generated class for the ModalPayAdminOrderPage page.
 *
 * See https://ionicframework.com/docs/components/#navigation for more info on
 * Ionic pages and navigation.
 */
@Component({
  selector: 'page-modal-pay-admin-order',
  templateUrl: 'modal-pay-admin-order.html',
})
export class ModalPayAdminOrderPage extends ModalPage {
  adminTableOrder: AdminTableOrder;
  adminCustomer: AdminCustomer;
  store: Store;
  discounts: Array<
    {
      name: string,
      type: DiscountType,
      number: number,
    }> = [];

  constructor(public navCtrl: NavController, public navParams: NavParams,
    public viewCtrl: ViewController, public events: Events,
    public loadingProvider: LoadingProvider, private modalCtrl: ModalController,
    private commonProvider: CommonCodeProvider) {
    super(viewCtrl, events)
    this.adminTableOrder = this.navParams.get('adminOrder');
  }

  paymentConfirmation($event) {
    this.dismiss();
    this.loadingProvider.dismiss();
  }

  dismiss() {
    this.viewCtrl.dismiss();
  }

  selectItemsToPay() {

  }

  assignCustomer() {
    let modal = this.modalCtrl.create(ModalAddAdminCustomerPage, { adminCustomer: this.adminCustomer }, { enableBackdropDismiss: true });
    modal.onDidDismiss(res => {
      if (res && res.adminCustomer) {
        this.adminCustomer = res.adminCustomer;
      }
    });
    modal.present();
  }

  addDiscounts() {
    let modal = this.modalCtrl.create(ModalDiscountsPage, { discounts: this.discounts }, { enableBackdropDismiss: true });
    modal.onDidDismiss(res => {
      if (res && res.discounts) {
        this.discounts = this.commonProvider.cloneArray(res.discounts);
      }
    });
    modal.present();
  }

}
