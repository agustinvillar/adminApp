import { Component } from '@angular/core';
import { Events, NavController, NavParams, ViewController } from 'ionic-angular';
import { AdminPaymentStatus } from '../../app/enums';
import { AdminTableOrder } from '../../models/adminTableOrder';
import { Store } from '../../models/store';
import { AdminPaymentsProvider } from '../../providers/adminOrders/adminPayments';
import { InvoiceProvider } from '../../providers/API/invoice/invoice';
import { CashRegisterProvider } from '../../providers/cashRegister/cashRegister';
import { CommonCodeProvider } from '../../providers/common-code/common-code';
import * as Error from '../../providers/errors';
import { LoadingProvider } from '../../providers/loading/loading';
import { StoreProvider } from '../../providers/store/store';
import { UserProvider } from '../../providers/user/user';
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
  store: Store;

  constructor(public navCtrl: NavController, public navParams: NavParams,
    public viewCtrl: ViewController, public events: Events,
    private invoiceProvider: InvoiceProvider, private loadingProvider: LoadingProvider,
    private adminPaymentProvider: AdminPaymentsProvider, private commonProvider: CommonCodeProvider,
    private cashRegisterProvider: CashRegisterProvider, private userProvider: UserProvider,
    private storeProvider: StoreProvider) {
    super(viewCtrl, events)
    this.store = this.storeProvider.getCurrent();
  }

  ionViewDidLoad() {
    this.adminTableOrder = this.navParams.get("adminTableOrder");
  }

  async reOpenTable() {
    try {
      this.loadingProvider.present("Reabriendo mesa...");
      let data: any = {
        adminOrderId: this.adminTableOrder.id,
      }
      if (this.store.moduleCashRegister) {
        let cashRegister = this.cashRegisterProvider.getCurrentCashRegister();
        if (cashRegister && this.store.currentCashRegister) {
          if (cashRegister.isClosing) throw Error.ERROR_CASH_REGISTER_IS_CLOSING;
          data.cashRegisterId = cashRegister.id;
          data.userId = this.userProvider.getCurrentUser().id;
          data.globalRegisterRef = this.store.currentCashRegister.id;
        } else {
          throw Error.ERROR_NO_CASH_REGISTER_DEVOLUTION;
        }
      }
      let response = await this.invoiceProvider.nullTable(this.adminTableOrder);
      data.notes = response ? response.InvoiceEmiterList : null;
      this.adminPaymentProvider.nullAllTableInvoice(data);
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
