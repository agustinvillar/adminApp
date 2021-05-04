import { Injectable } from '@angular/core';
import { AngularFirestore } from 'angularfire2/firestore';
import firebase from 'firebase';
import { BehaviorSubject, Subscription } from 'rxjs';
import { LogProvider } from '../log/log';
import { AdminInvoice } from '../../models/adminInvoice';
import { AdminOrder } from '../../models/adminOrder';
import { CommonCodeProvider } from '../common-code/common-code';
import { AdminOrderStatus } from '../../app/enums';
import { ERROR_CANT_PAY_ALL_CART } from '../errors';
import { AdminTableOrder } from '../../models/adminTableOrder';

@Injectable()
export class AdminPaymentsProvider {
  private storeId;
  private subscribeToInvoices: Subscription;
  public adminInvoicesSubject: BehaviorSubject<AdminInvoice[]> = new BehaviorSubject<AdminInvoice[]>([]);

  constructor(
    public afs: AngularFirestore, public logProvider: LogProvider, public commonProvider: CommonCodeProvider
  ) { }

  init(storeId: string) {
    this.storeId = storeId;
  }

  async initInvoicesSubscription() {
    if (!this.subscribeToInvoices) {
      this.subscribeToInvoices = this.all().subscribe(invoices =>
        this.adminInvoicesSubject.next(invoices)
      );
    }
  }

  all() {
    return this.afs.collection<AdminInvoice>(`adminInvoices/${this.storeId}/invoices`, ref =>
      ref.orderBy('paymentDate', 'asc')
    ).snapshotChanges().map(actions => {
      return actions.map(a => {
        const data = a.payload.doc.data() as AdminInvoice;
        const id = a.payload.doc.id;
        return { id, ...data };
      });
    });
  }

  transactionCreateInvoice(invoice) {
    let invoiceRef = this.afs.collection(`adminInvoices/${this.storeId}/invoices/`).ref.doc();
    invoice.id = invoiceRef.id;
    return firebase.firestore().runTransaction(t => {
      const orderRef = this.afs.doc<AdminOrder>('adminOrders/' + this.storeId + '/orders/' + invoice.adminOrder.id);
      return t.get(orderRef.ref).then(doc => {
        let adminOrder = doc.data();
        let paymentToSave = this.commonProvider.cloneObject(invoice);
        paymentToSave.adminOrder = null;
        return t.update(orderRef.ref, {
          payment: paymentToSave,
          status: AdminOrderStatus.PAYED,
          canClose: true,
        });
      }).then(() => {
        return t.set(invoiceRef, invoice);
      });
    });
  }

  transactionCreateInvoiceMultiple(invoice, oldItemList, itemsToPay, partial) {
    let invoiceRef = this.afs.collection(`adminInvoices/${this.storeId}/invoices/`).ref.doc();
    invoice.id = invoiceRef.id;
    return firebase.firestore().runTransaction(t => {
      const orderRef = this.afs.doc<AdminOrder>('adminOrders/' + this.storeId + '/orders/' + invoice.adminOrder.id);
      return t.get(orderRef.ref).then(doc => {
        let adminOrder = doc.data() as AdminTableOrder;
        if (!this.commonProvider.checkCanPayAll(adminOrder.items, itemsToPay)) throw ERROR_CANT_PAY_ALL_CART;
        let paymentToSave = this.commonProvider.cloneObject(invoice);
        paymentToSave.adminOrder = null;
        if (!adminOrder.invoiceList) adminOrder.invoiceList = [];
        adminOrder.invoiceList.push(paymentToSave);
        let canClose;
        let list;
        if (!partial) this.commonProvider.setIsPaid(itemsToPay);
        list = this.commonProvider.concatArray(oldItemList, itemsToPay);
        canClose = this.commonProvider.checkIfListIsPaid(list) ;
        adminOrder.items = list;
        this.commonProvider.calculateAdminOrderTotal(adminOrder);
        return t.update(orderRef.ref, {
          invoiceList: adminOrder.invoiceList,
          items: list,
          subTotal: adminOrder.subTotal,
          total: adminOrder.total,
          totalDiscounts: adminOrder.totalDiscounts,
          totalCutlery: adminOrder.totalCutlery,
          totalArtisticCutlery: adminOrder.totalArtisticCutlery,
          status: canClose ? AdminOrderStatus.PAYED : AdminOrderStatus.OPEN,
          canClose: canClose,
        });
      }).then(() => {
        return t.set(invoiceRef, invoice);
      });
    });
  }

}
