import { Injectable } from '@angular/core';
import { AngularFirestore } from 'angularfire2/firestore';
import firebase from 'firebase';
import { BehaviorSubject, Subscription } from 'rxjs';
import { LogProvider } from '../log/log';
import { AdminPayment } from '../../models/adminPayment';
import { AdminOrder } from '../../models/adminOrder';
import { CommonCodeProvider } from '../common-code/common-code';
import { AdminOrderStatus } from '../../app/enums';

@Injectable()
export class AdminPaymentsProvider {
  private storeId;
  private subscribeToPayments: Subscription;
  public adminPaymentsSubject: BehaviorSubject<AdminPayment[]> = new BehaviorSubject<AdminPayment[]>([]);

  constructor(
    public afs: AngularFirestore, public logProvider: LogProvider, public commonProvider:CommonCodeProvider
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
        });
      }).then(() => {
        return t.set(paymentRef, payment);
      });
    });
  }

}
