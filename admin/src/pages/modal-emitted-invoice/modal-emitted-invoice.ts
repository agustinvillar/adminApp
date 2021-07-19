import { Component } from '@angular/core';
import { Events, IonicPage, ModalController, NavController, NavParams, ViewController } from 'ionic-angular';
import { Subscription } from 'rxjs';
import { AdminPaymentStatus, userType } from '../../app/enums';
import { AdminPayment } from '../../models/adminPayment';
import { AdminTableOrder } from '../../models/adminTableOrder';
import { Store } from '../../models/store';
import { User } from '../../models/user';
import { AdminOrdersProvider } from '../../providers/adminOrders/adminOrders';
import { AdminPaymentsProvider } from '../../providers/adminOrders/adminPayments';
import { InvoiceProvider } from '../../providers/API/invoice/invoice';
import { CashRegisterProvider } from '../../providers/cashRegister/cashRegister';
import { CommonCodeProvider } from '../../providers/common-code/common-code';
import * as Error from '../../providers/errors';
import { LoadingProvider } from '../../providers/loading/loading';
import { ADMIN_PAGES } from '../../providers/pages';
import { PrintProvider } from '../../providers/print/print';
import { StoreProvider } from '../../providers/store/store';
import { UserProvider } from '../../providers/user/user';
import { ModalPage } from '../abstracts/modal';
import { ModalAdminConfirmPaymentPage } from '../modal-admin-confirm-payment/modal-admin-confirm-payment';

@IonicPage()
@Component({
  selector: 'page-modal-emitted-invoice',
  templateUrl: 'modal-emitted-invoice.html',
})
export class ModalEmittedInvoicePage extends ModalPage {
  adminTableOrder: AdminTableOrder;
  enumPaymentStatus = AdminPaymentStatus;
  subscription: Subscription;
  canBillAndClose: boolean;
  store: Store;

  constructor(public navCtrl: NavController, public navParams: NavParams,
    public viewCtrl: ViewController, public events: Events, public loadingProvider: LoadingProvider,
    private adminPaymentProvider: AdminPaymentsProvider, private modalCtrl: ModalController,
    private adminOrderProvider: AdminOrdersProvider, private userProvider: UserProvider,
    private invoiceProvider: InvoiceProvider, private commonProvider: CommonCodeProvider,
    private printProvider: PrintProvider, private cashRegisterProvider: CashRegisterProvider,
    private storeProvider: StoreProvider) {
    super(viewCtrl, events)
    this.store = this.storeProvider.getCurrent();
    this.adminTableOrder = this.navParams.get("adminOrder");
    this.subscription = this.adminOrderProvider.getAdminOrder(this.adminTableOrder).subscribe(res => {
      let aux: any = res;
      this.adminTableOrder = aux;
    });
  }

  ionViewWillLoad() {
    let usr: User = this.userProvider.getCurrentUser();
    this.canBillAndClose = usr.userType == userType.admin || usr.userType == userType.cahseer;
  }

  dismiss() {
    if (this.subscription) this.subscription.unsubscribe();
    this.viewCtrl.dismiss();
  }

  async nullInvoice(payment: AdminPayment) {
    try {
      await this.loadingProvider.present("Anulando factura...");

      let data: any = {
        payment: payment,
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
          throw Error.ERROR_NO_CASH_REGISTER_DEVOLUTION
        }
      }
      let response = await this.invoiceProvider.nullInvoice(payment);
      payment.note = response;
      await this.adminPaymentProvider.nullTableInvoice(data);
      this.printProvider.startJspmWSAndPrintInvoice(response.UrlPdf);
    } catch (err) {
      console.log(err);
      this.commonProvider.showErrorMsg("No se pudo anular la factura, motivo:" + err ? err.msg ? err.msg : err : "");
    }

    this.loadingProvider.dismiss();
  }

  payInvoice(payment: AdminPayment) {
    let modal = this.modalCtrl.create(ADMIN_PAGES.MODAL_ADMIN_CONFIRM_ORDER_PAGE, { payment: payment, adminOrder: this.adminTableOrder }, { enableBackdropDismiss: true });
    modal.onDidDismiss(res => {
    });
    modal.present();
  }

}
