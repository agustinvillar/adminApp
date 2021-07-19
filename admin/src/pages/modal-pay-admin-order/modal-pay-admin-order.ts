import { Component } from '@angular/core';
import { NavController, NavParams, ViewController, Events, ModalController, IonicPage } from 'ionic-angular';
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
import { ADMIN_PAGES } from '../../providers/pages';

@IonicPage()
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
    let modal = this.modalCtrl.create(ADMIN_PAGES.MODAL_ADD_ADMIN_CUSTOMER_PAGE, { adminCustomer: this.adminCustomer }, { enableBackdropDismiss: true });
    modal.onDidDismiss(res => {
      if (res) {
        this.adminCustomer = res.adminCustomer;
      }
    });
    modal.present();
  }

  addDiscounts() {
    let modal = this.modalCtrl.create(ADMIN_PAGES.MODAL_DISCOUNTS_PAGE, { discounts: this.discounts }, { enableBackdropDismiss: true });
    modal.onDidDismiss(res => {
      if (res && res.discounts) {
        this.discounts = this.commonProvider.cloneArray(res.discounts);
      }
    });
    modal.present();
  }

}
