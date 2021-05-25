import { Component } from '@angular/core';
import { ModalController, NavParams, ViewController } from 'ionic-angular';
import Swal from 'sweetalert2';

import { AdminOrder } from '../../models/adminOrder';
import { Store } from '../../models/store';

import { AdminOrderStatus, DiscountType } from '../../app/enums';
import { AdminOrderPayPage } from '../adminOrderPay/adminOrderPay';

import { AdminOrdersProvider } from '../../providers/adminOrders/adminOrders';
import { LoadingProvider } from '../../providers/loading/loading';
import { LogProvider } from '../../providers/log/log';
import { StoreProvider } from '../../providers/store/store';
import { AdminOrderBillPage } from '../admin-order-bill/admin-order-bill';
import { PrintProvider } from '../../providers/print/print';
import { InvoiceProvider } from '../../providers/API/invoice/invoice';
import { AdminPaymentsProvider } from '../../providers/adminOrders/adminPayments';

@Component({
  selector: 'page-adminorderdetail',
  templateUrl: 'adminOrderDetail.html',
})
export class AdminOrderDetailPage {
  discountTypes = DiscountType;
  order: AdminOrder;
  status = AdminOrderStatus;

  store: Store;
  userAddress: string;
  userPhone: string;

  constructor(
    private adminOrdersProvider: AdminOrdersProvider, private storeProvider: StoreProvider,
    private navParams: NavParams, private viewCtrl: ViewController, private logProvider: LogProvider,
    public modalCtrl: ModalController, private loadingProvider: LoadingProvider,
    private printProvider: PrintProvider, private invoiceProvider:InvoiceProvider,
    private adminPaymentProvider:AdminPaymentsProvider,
  ) {
    this.order = this.navParams.get('order');
    this.store = this.storeProvider.getCurrent();
  }

  edit() {
    this.viewCtrl.dismiss({ edit: true });
  }

  async delete() {
    const swal = await Swal({
      type: 'warning',
      title: '¿Desea eliminar el pedido?',
      showCancelButton: true,
      confirmButtonText: 'Eliminar',
      cancelButtonText: 'Cancelar'
    });
    if (!swal.value) return;

    try {
      await this.loadingProvider.present('Eliminando...');
      await this.adminOrdersProvider.deleteOrder(this.order.id);
      this.viewCtrl.dismiss({ filter: true });
      this.loadingProvider.dismiss();
    } catch (e) {
      this.errorSwal(e);
      this.logProvider.logAdminError("AdminOrderDetailPage", "delete D441", e);
    }
  }

  pay() {
    const modal = this.modalCtrl.create(AdminOrderPayPage, { order: this.order });
    modal.present();
    modal.onDidDismiss(data => {
      if (data && data.closeModal) this.dismiss();
    });
  }

  async reopen() {
    const swal = await Swal({
      type: 'warning',
      title: '¿Desea reabrir el pedido?',
      showCancelButton: true,
      confirmButtonText: 'Reabrir',
      cancelButtonText: 'Cancelar'
    });
    if (!swal.value) return;
    try {
      await this.loadingProvider.present('Reabriendo pedido...');   
      let response = await this.invoiceProvider.nullInvoice(this.order.payment);
      this.order.payment.note = response;
      await this.adminPaymentProvider.nullOrderInvoice(this.order.payment, this.order.id);
      this.order.status = this.status.OPEN;
    } catch(e) {
      this.errorSwal(e);
      this.logProvider.logAdminError("AdminOrderDetailPage", "reopen R443", e);
    }
    this.loadingProvider.dismiss();
  }

  reprint() {
    if (this.order.payment && this.order.payment.invoice && this.order.payment.invoice.UrlPdf) this.printProvider.printInvoice(this.order.payment.invoice.UrlPdf);
  }

  bill() {
    const modal = this.modalCtrl.create(AdminOrderBillPage, { order: this.order });
    modal.present();
    modal.onDidDismiss(data => {
      if (data && data.closeModal) this.dismiss();
    });
  }

  errorSwal(error: string) {
    Swal({
      type: 'error',
      title: 'Error',
      text: error
    });
    this.loadingProvider.dismiss();
  }

  dismiss() {
    this.viewCtrl.dismiss();
  }
}