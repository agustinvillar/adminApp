import { Component } from '@angular/core';
import { Events, IonicPage, NavController, NavParams, ViewController } from 'ionic-angular';
import { AdminOrder } from '../../models/adminOrder';
import { AdminPayment } from '../../models/adminPayment';
import { ModalPage } from '../abstracts/modal';

@IonicPage()
@Component({
  selector: 'page-modal-admin-confirm-payment',
  templateUrl: 'modal-admin-confirm-payment.html',
})
export class ModalAdminConfirmPaymentPage extends ModalPage {
  adminOrder: AdminOrder;
  payment: AdminPayment;


  constructor(public navCtrl: NavController, public navParams: NavParams,
    public viewCtrl: ViewController, public events: Events,) {
    super(viewCtrl, events)
  }

  ionViewWillEnter() {
    this.adminOrder = this.navParams.get('adminOrder');
    this.payment = this.navParams.get('payment');
  }

  paymentConfirmed(event) {
    this.dismiss();
  }

  dismiss() {
    this.viewCtrl.dismiss();
  }

}
