import { Component } from '@angular/core';
import { Events, NavController, NavParams, ViewController } from 'ionic-angular';
import { AdminPaymentStatus } from '../../app/enums';
import { AdminTableOrder } from '../../models/adminTableOrder';
import { AdminPaymentsProvider } from '../../providers/adminOrders/adminPayments';
import { InvoiceProvider } from '../../providers/API/invoice/invoice';
import { CommonCodeProvider } from '../../providers/common-code/common-code';
import { LoadingProvider } from '../../providers/loading/loading';
import { ModalPage } from '../abstracts/modal';

/**
 * Generated class for the ModalManualDetailsPage page.
 *
 * See https://ionicframework.com/docs/components/#navigation for more info on
 * Ionic pages and navigation.
 */
@Component({
  selector: 'page-modal-manual-details',
  templateUrl: 'modal-manual-details.html',
})
export class ModalManualDetailsPage extends ModalPage {
  adminTableOrder: AdminTableOrder;
  enumPaymentStatus = AdminPaymentStatus;

  constructor(public navCtrl: NavController, public navParams: NavParams,
    public viewCtrl: ViewController, public events: Events,
    private invoiceProvider: InvoiceProvider, private loadingProvider: LoadingProvider,
    private adminPaymentProvider: AdminPaymentsProvider, private commonProvider: CommonCodeProvider) {
    super(viewCtrl, events)
  }

  ionViewDidLoad() {
    this.adminTableOrder = this.navParams.get("adminTableOrder");
  }

  async reOpenTable() {
    try {
      this.loadingProvider.present("Reabriendo mesa...");
      let response = await this.invoiceProvider.nullTable(this.adminTableOrder);
      let notes = response ? response.InvoiceEmiterList : null;
      this.adminPaymentProvider.nullAllTableInvoice(this.adminTableOrder.id, notes);
      this.goToManual();
    } catch (err) {
      console.log(err);
      this.commonProvider.showErrorMsg("No se pudo reabrir la mesa");
    }
    this.loadingProvider.dismiss();
  }

  goToManual() {
    this.viewCtrl.dismiss({ goToManual: true })
  }

  dismiss() {
    this.viewCtrl.dismiss();
  }

}
