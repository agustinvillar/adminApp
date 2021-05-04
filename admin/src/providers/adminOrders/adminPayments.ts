import { Injectable } from '@angular/core';
import { AngularFirestore } from 'angularfire2/firestore';
import firebase from 'firebase';
import { BehaviorSubject, Subscription } from 'rxjs';
import { LogProvider } from '../log/log';
import { AdminPayment } from '../../models/adminPayment';
import { AdminOrder } from '../../models/adminOrder';
import { CommonCodeProvider } from '../common-code/common-code';
import { AdminOrderStatus } from '../../app/enums';
import { ERROR_CANT_PAY_ALL_CART } from '../errors';
import { AdminTableOrder } from '../../models/adminTableOrder';

@Injectable()
export class AdminPaymentsProvider {
  private storeId;
  private subscribeToPayments: Subscription;
  public adminPaymentsSubject: BehaviorSubject<AdminPayment[]> = new BehaviorSubject<AdminPayment[]>([]);

  constructor(
    public afs: AngularFirestore, public logProvider: LogProvider, public commonProvider: CommonCodeProvider
  ) { }

  init(storeId: string) {
    this.storeId = storeId;
  }

  async initPaymentsSubscription() {
    if (!this.subscribeToPayments) {
      this.subscribeToPayments = this.all().subscribe(payments =>
        this.adminPaymentsSubject.next(payments)
      );
    }
  }

  all() {
    return this.afs.collection<AdminPayment>(`adminPayments/${this.storeId}/payments`, ref =>
      ref.orderBy('paymentDate', 'asc')
    ).snapshotChanges().map(actions => {
      return actions.map(a => {
        const data = a.payload.doc.data() as AdminPayment;
        const id = a.payload.doc.id;
        return { id, ...data };
      });
    });
  }

  transactionCreatePayment(payment) {
    let paymentRef = this.afs.collection(`adminPayments/${this.storeId}/payments/`).ref.doc();
    payment.id = paymentRef.id;
    return firebase.firestore().runTransaction(t => {
      const orderRef = this.afs.doc<AdminOrder>('adminOrders/' + this.storeId + '/orders/' + payment.adminOrder.id);
      return t.get(orderRef.ref).then(doc => {
        let adminOrder = doc.data();
        let paymentToSave = this.commonProvider.cloneObject(payment);
        paymentToSave.adminOrder = null;
        return t.update(orderRef.ref, {
          payment: paymentToSave,
          status: AdminOrderStatus.PAYED,
          canClose: true,
        });
      }).then(() => {
        return t.set(paymentRef, payment);
      });
    });
  }

  transactionCreatePaymentMultiple(payment:AdminPayment, itemsToPay, partial) {
    let paymentRef = this.afs.collection(`adminPayments/${this.storeId}/payments/`).ref.doc();
    payment.id = paymentRef.id;
    return firebase.firestore().runTransaction(t => {
      const orderRef = this.afs.doc<AdminOrder>('adminOrders/' + this.storeId + '/orders/' + payment.adminOrder.id);
      return t.get(orderRef.ref).then(doc => {
        let adminOrder = doc.data() as AdminTableOrder;
        let paymentToSave = this.commonProvider.cloneObject(payment);
        paymentToSave.adminOrder = null;
        if (!adminOrder.payments) adminOrder.payments = [];
        adminOrder.payments.push(paymentToSave);
        let canClose;
        adminOrder.items = payment.adminOrder.items;
        canClose = !adminOrder.items.length;
        this.commonProvider.calculateAdminOrderTotal(adminOrder);
        return t.update(orderRef.ref, {
          payments: adminOrder.payments,
          items: adminOrder.items,
          subTotal: adminOrder.subTotal,
          total: adminOrder.total,
          totalDiscounts: adminOrder.totalDiscounts,
          totalCutlery: adminOrder.totalCutlery,
          totalArtisticCutlery: adminOrder.totalArtisticCutlery,
          status: canClose ? AdminOrderStatus.PAYED : AdminOrderStatus.OPEN,
          canClose: canClose,
        });
      }).then(() => {
        return t.set(paymentRef, payment);
      });
    });
  }


  

}
