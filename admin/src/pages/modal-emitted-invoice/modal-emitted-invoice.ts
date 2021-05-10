import { Component } from '@angular/core';
import { Events, ModalController, NavController, NavParams, ViewController } from 'ionic-angular';
import { AdminPaymentStatus } from '../../app/enums';
import { AdminPayment } from '../../models/adminPayment';
import { AdminTableOrder } from '../../models/adminTableOrder';
import { AdminPaymentsProvider } from '../../providers/adminOrders/adminPayments';
import { LoadingProvider } from '../../providers/loading/loading';
import { ModalPage } from '../abstracts/modal';
import { ModalAdminConfirmPaymentPage } from '../modal-admin-confirm-payment/modal-admin-confirm-payment';

@Component({
  selector: 'page-modal-emitted-invoice',
  templateUrl: 'modal-emitted-invoice.html',
})
export class ModalEmittedInvoicePage extends ModalPage {
  adminTableOrder: AdminTableOrder;
  enumPaymentStatus = AdminPaymentStatus;

  constructor(public navCtrl: NavController, public navParams: NavParams,
    public viewCtrl: ViewController, public events: Events, public loadingProvider: LoadingProvider,
    private adminPaymentProvider: AdminPaymentsProvider, private modalCtrl: ModalController) {
    super(viewCtrl, events)
    this.adminTableOrder = this.navParams.get("adminOrder");
  }

  dismiss() {
    this.viewCtrl.dismiss();
  }

  async nullInvoice(payment: AdminPayment) {
    await this.loadingProvider.present("Anulando factura...");
    await this.adminPaymentProvider.nullInvoice(payment, this.adminTableOrder.id);
    this.loadingProvider.dismiss();
  }

  payInvoice(payment: AdminPayment) {
    let modal = this.modalCtrl.create(ModalAdminConfirmPaymentPage, { payment: payment, adminOrder: this.adminTableOrder }, { enableBackdropDismiss: true });
    modal.onDidDismiss(res => {
    });
    modal.present();
  }

}
