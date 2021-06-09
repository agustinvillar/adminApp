import { Injectable } from '@angular/core';
import { AngularFirestore } from 'angularfire2/firestore';
import firebase from 'firebase';
import { BehaviorSubject, Subscription } from 'rxjs';
import { LogProvider } from '../log/log';
import { AdminPayment } from '../../models/adminPayment';
import { AdminOrder } from '../../models/adminOrder';
import { CommonCodeProvider } from '../common-code/common-code';
import { AdminOrderStatus, AdminOrderType, AdminPaymentStatus, CashMovementType } from '../../app/enums';
import { ERROR_CANT_PAY_ALL_CART } from '../errors';
import { AdminTableOrder } from '../../models/adminTableOrder';
import { GeneralProvider } from '../API/general/general';
import moment from 'moment';
import { CashRegisterResto } from '../../models/CashRegisterResto';
import { CashRegisterUser } from '../../models/CashRegisterUser';

@Injectable()
export class AdminPaymentsProvider {
  private storeId;
  private subscribeToPayments: Subscription;
  public adminPaymentsSubject: BehaviorSubject<AdminPayment[]> = new BehaviorSubject<AdminPayment[]>([]);

  constructor(
    public afs: AngularFirestore, public logProvider: LogProvider,
    public commonProvider: CommonCodeProvider, private generalProvider: GeneralProvider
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
          status: AdminOrderStatus.BILLED,
        });
      }).then(() => {
        return t.set(paymentRef, payment);
      });
    });
  }

  transactionCreatePaymentMultiple(payment: AdminPayment, itemsToPay, itemsLeftToPay, partial) {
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
        adminOrder.items = itemsLeftToPay;
        this.commonProvider.calculateAdminOrderTotal(adminOrder);
        let status = this.commonProvider.tableStatus(adminOrder);
        console.log(status);
        return t.update(orderRef.ref, {
          payments: adminOrder.payments,
          items: adminOrder.items,
          subTotal: adminOrder.subTotal,
          total: adminOrder.total,
          totalDiscounts: adminOrder.totalDiscounts,
          totalCutlery: adminOrder.totalCutlery,
          totalArtisticCutlery: adminOrder.totalArtisticCutlery,
          status: status,
        });
      }).then(() => {
        return t.set(paymentRef, payment);
      });
    });
  }

  transactionSetPaidStatus(paymentData: AdminPayment, adminOrderData: AdminOrder, cashRegister?: CashRegisterUser) {
    let paymentRef = this.afs.doc(`adminPayments/${this.storeId}/payments/` + paymentData.id);
    return firebase.firestore().runTransaction(async t => {
      const orderRef = this.afs.doc<AdminOrder>('adminOrders/' + this.storeId + '/orders/' + adminOrderData.id);
      let doc = await t.get(orderRef.ref);
      let adminOrder = doc.data() as AdminOrder;
      if (adminOrder.type == AdminOrderType.TABLE) {
        adminOrder.payments.forEach(p => {
          if (p.id == paymentData.id) {
            p.status = AdminPaymentStatus.PAY_COMPLETED;
            p.payMethod = paymentData.payMethod;
            if (paymentData.tip) p.tip = paymentData.tip;
          }
        })
        await t.update(orderRef.ref, {
          payments: adminOrder.payments,
          status: this.commonProvider.tableStatus(adminOrder)
        });
        if (cashRegister) {
          const cashRef = this.afs.doc<CashRegisterUser>('cashRegisterUser/' + this.storeId + '/cashRegister/' + cashRegister.id).ref;
          let doc = await t.get(cashRef);
          let cashUser = doc.data() as CashRegisterUser;
          if (!cashUser.movements) cashUser.movements = [];
          cashUser.movements.push({
            paymentRef: paymentData.id,
            amount: paymentData.total,
            payMethod: paymentData.payMethod,
            type: CashMovementType.DEPOSIT,
            time: this.generalProvider.getCalculatedTime().format('YYYY-MM-DD HH:mm'),
          })
          if (paymentData.payMethod.cash) {
            cashUser.total += paymentData.total;
          }
          await t.update(cashRef, {
            movements: cashUser.movements,
            total: cashUser.total,
          })
        }
      } else {
        adminOrder.payment.status = AdminPaymentStatus.PAY_COMPLETED;
        await t.update(orderRef.ref, {
          payment: adminOrder.payment,
          status: AdminOrderStatus.PAYED,
        });
      }

      return t.update(paymentRef.ref, {
        status: AdminPaymentStatus.PAY_COMPLETED,
        payMethod: paymentData.payMethod,
        tip: paymentData.tip ? paymentData.tip : null,
      })
    });
  }


  transactionPaymentSetAllPaid(adminTableOrder: AdminTableOrder) {
    return firebase.firestore().runTransaction(async t => {
      const orderRef = this.afs.doc<AdminOrder>('adminOrders/' + this.storeId + '/orders/' + adminTableOrder.id);
      let doc = await t.get(orderRef.ref);
      let adminOrder = doc.data() as AdminTableOrder;
      if (adminOrder.payments) {
        adminOrder.payments.forEach(p => {
          p.status = AdminPaymentStatus.PAY_COMPLETED;
        })
      }
      let paymentRef;
      for (let payment of adminTableOrder.payments) {
        paymentRef = this.afs.doc(`adminPayments/${this.storeId}/payments/` + payment.id);
        await t.update(paymentRef.ref, {
          status: AdminPaymentStatus.PAY_COMPLETED,
        });
      }
      return t.update(orderRef.ref, {
        payments: adminOrder.payments,
        status: AdminOrderStatus.PAYED,
      });
    });
  }


  nullOrderInvoice(payment: AdminPayment, adminOrderId) {
    let paymentRef = this.afs.doc(`adminPayments/${this.storeId}/payments/${payment.id}`).ref;
    payment.status = AdminPaymentStatus.INVOICE_NULLED;
    return firebase.firestore().runTransaction(t => {
      const orderRef = this.afs.doc<AdminOrder>('adminOrders/' + this.storeId + '/orders/' + adminOrderId);
      return t.get(orderRef.ref).then(doc => {
        let adminOrder = doc.data() as AdminOrder;
        this.commonProvider.calculateAdminOrderTotal(adminOrder);
        return t.update(orderRef.ref, {
          payment: payment,
          status: AdminOrderStatus.OPEN,
        });
      }).then(() => {
        return t.update(paymentRef, {
          status: payment.status,
          note: payment.note ? payment.note : null,
        });
      });
    });
  }

  nullTableInvoice(payment: AdminPayment, adminOrderId) {
    let paymentRef = this.afs.doc(`adminPayments/${this.storeId}/payments/${payment.id}`).ref;
    payment.status = AdminPaymentStatus.INVOICE_NULLED;
    return firebase.firestore().runTransaction(t => {
      const orderRef = this.afs.doc<AdminOrder>('adminOrders/' + this.storeId + '/orders/' + adminOrderId);
      return t.get(orderRef.ref).then(doc => {
        let adminOrder = doc.data() as AdminTableOrder;
        adminOrder.items = this.commonProvider.groupSameItems(adminOrder.items, payment.items);
        let foundPayment = adminOrder.payments.find(p => { return p.id == payment.id });
        if (foundPayment) foundPayment.status = AdminPaymentStatus.INVOICE_NULLED;
        if (payment.note) foundPayment.note = payment.note;
        this.commonProvider.calculateAdminOrderTotal(adminOrder);
        return t.update(orderRef.ref, {
          payments: adminOrder.payments,
          items: adminOrder.items,
          subTotal: adminOrder.subTotal,
          total: adminOrder.total,
          totalDiscounts: adminOrder.totalDiscounts,
          totalCutlery: adminOrder.totalCutlery,
          totalArtisticCutlery: adminOrder.totalArtisticCutlery,
          status: this.commonProvider.tableStatus(adminOrder)
        });
      }).then(() => {
        return t.update(paymentRef, {
          status: payment.status,
          note: payment.note ? payment.note : null,
        });
      });
    });
  }

  nullAllTableInvoice(adminOrderId, notes) {
    return firebase.firestore().runTransaction(async t => {
      const orderRef = this.afs.doc<AdminOrder>('adminOrders/' + this.storeId + '/orders/' + adminOrderId);
      let doc = await t.get(orderRef.ref)
      let adminOrder = doc.data() as AdminTableOrder;
      let paymentRef;
      let note;
      for (let payment of adminOrder.payments) {
        adminOrder.items = this.commonProvider.groupSameItems(adminOrder.items, payment.items);
        payment.status = AdminPaymentStatus.INVOICE_NULLED;
        note = notes.find(n => { return n.InvoiceId == payment.invoice.InvoiceId })
        if (note) payment.note = note;
        paymentRef = this.afs.doc(`adminPayments/${this.storeId}/payments/${payment.id}`).ref;
        await t.update(paymentRef, {
          status: payment.status,
          note: payment.note ? payment.note : null,
        });
      }
      let time = await this.generalProvider.getServerTime();
      let date = moment(time, 'YYYY-MM-DD HH:mm').format('YYYY-MM-DD HH:mm');
      if (!adminOrder.reOpenedDates) adminOrder.reOpenedDates = [];
      adminOrder.reOpenedDates.push(date)
      this.commonProvider.calculateAdminOrderTotal(adminOrder);
      return t.update(orderRef.ref, {
        payments: adminOrder.payments,
        items: adminOrder.items,
        subTotal: adminOrder.subTotal,
        total: adminOrder.total,
        totalDiscounts: adminOrder.totalDiscounts,
        totalCutlery: adminOrder.totalCutlery,
        totalArtisticCutlery: adminOrder.totalArtisticCutlery,
        status: AdminOrderStatus.OPEN,
        reOpened: true,
        reOpenedDates: adminOrder.reOpenedDates,
      });
    });
  }

}
