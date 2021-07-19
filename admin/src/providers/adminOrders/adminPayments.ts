import { Injectable } from "@angular/core";
import { AngularFirestore } from "angularfire2/firestore";
import firebase from "firebase";
import { BehaviorSubject, Subscription } from "rxjs";
import { LogProvider } from "../log/log";
import { AdminPayment } from "../../models/adminPayment";
import { AdminOrder } from "../../models/adminOrder";
import { CommonCodeProvider } from "../common-code/common-code";
import {
  AdminOrderStatus,
  AdminOrderType,
  AdminPaymentStatus,
  MovementType,
} from "../../app/enums";
import { ERROR_CANT_PAY_ALL_CART } from "../errors";
import { AdminTableOrder } from "../../models/adminTableOrder";
import { GeneralProvider } from "../API/general/general";
import moment from "moment";
import { ItemProvider } from "../item/item";

@Injectable()
export class AdminPaymentsProvider {
  private storeId;
  private subscribeToPayments: Subscription;
  public adminPaymentsSubject: BehaviorSubject<AdminPayment[]> =
    new BehaviorSubject<AdminPayment[]>([]);

  constructor(
    public afs: AngularFirestore,
    public logProvider: LogProvider,
    public commonProvider: CommonCodeProvider,
    private generalProvider: GeneralProvider,
    private itemProvider:ItemProvider,
  ) {}

  init(storeId: string) {
    this.storeId = storeId;
  }

  async initPaymentsSubscription() {
    if (!this.subscribeToPayments) {
      this.subscribeToPayments = this.all().subscribe((payments) =>
        this.adminPaymentsSubject.next(payments)
      );
    }
  }

  all() {
    return this.afs
      .collection<AdminPayment>(
        `adminPayments/${this.storeId}/payments`,
        (ref) => ref.orderBy("paymentDate", "asc")
      )
      .snapshotChanges()
      .map((actions) => {
        return actions.map((a) => {
          const data = a.payload.doc.data() as AdminPayment;
          const id = a.payload.doc.id;
          return { id, ...data };
        });
      });
  }

  transactionCreatePayment(payment) {
    let paymentRef = this.afs
      .collection(`adminPayments/${this.storeId}/payments/`)
      .ref.doc();
    payment.id = paymentRef.id;
    return firebase.firestore().runTransaction((t) => {
      const orderRef = this.afs.doc<AdminOrder>(
        "adminOrders/" + this.storeId + "/orders/" + payment.adminOrder.id
      );
      return t
        .get(orderRef.ref)
        .then((doc) => {
          let adminOrder = doc.data();
          let paymentToSave = this.commonProvider.cloneObject(payment);
          paymentToSave.adminOrder = null;
          return t.update(orderRef.ref, {
            payment: paymentToSave,
            status: AdminOrderStatus.BILLED,
          });
        })
        .then(() => {
          return t.set(paymentRef, payment);
        });
    });
  }

  transactionCreatePaymentMultiple(
    payment: AdminPayment,
    itemsToPay,
    itemsLeftToPay,
    partial
  ) {
    let paymentRef = this.afs
      .collection(`adminPayments/${this.storeId}/payments/`)
      .ref.doc();
    payment.id = paymentRef.id;
    return firebase.firestore().runTransaction((t) => {
      const orderRef = this.afs.doc<AdminOrder>(
        "adminOrders/" + this.storeId + "/orders/" + payment.adminOrder.id
      );
      return t
        .get(orderRef.ref)
        .then((doc) => {
          let adminOrder = doc.data() as AdminTableOrder;
          let paymentToSave = this.commonProvider.cloneObject(payment);
          paymentToSave.adminOrder = null;
          if (!adminOrder.payments) adminOrder.payments = [];
          adminOrder.payments.push(paymentToSave);
          adminOrder.items = itemsLeftToPay;
          this.commonProvider.calculateAdminOrderTotal(adminOrder);
          let status = this.tableStatus(adminOrder);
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
        })
        .then(() => {
          return t.set(paymentRef, payment);
        });
    });
  }

  transactionSetPaidStatus(data: {
    paymentData: AdminPayment;
    adminOrderData: AdminOrder;
    cashRegisterId?: string;
    globalRegisterRef?: string;
    userId?: string;
  }) {
    let paymentRef = this.afs.doc(
      `adminPayments/${this.storeId}/payments/` + data.paymentData.id
    );
    return firebase.firestore().runTransaction(async (t) => {
      const orderRef = this.afs.doc<AdminOrder>(
        "adminOrders/" + this.storeId + "/orders/" + data.adminOrderData.id
      );
      let doc = await t.get(orderRef.ref);
      let adminOrder = doc.data() as AdminOrder;
      let payment = data.paymentData;
      if (adminOrder.type == AdminOrderType.TABLE) {
        adminOrder.payments.forEach((p) => {
          if (p.id == data.paymentData.id) {
            p.status = AdminPaymentStatus.PAY_COMPLETED;
            p.payMethod = data.paymentData.payMethod;
            if (data.paymentData.tip) p.tip = data.paymentData.tip;
            payment = p;
          }
        });
        await t.update(orderRef.ref, {
          payments: adminOrder.payments,
          status: this.tableStatus(adminOrder),
        });
      } else {
        adminOrder.payment.status = AdminPaymentStatus.PAY_COMPLETED;
        await t.update(orderRef.ref, {
          payment: adminOrder.payment,
          status: AdminOrderStatus.PAYED,
        });
      }
      if (data.cashRegisterId) {
        const cashMovementRef = this.afs
          .collection<AdminOrder>(
            "cashMovement/" + this.storeId + "/cashMovement/"
          )
          .ref.doc();
        let cashRegister = this.createAdminPaymentMovement(
          data.cashRegisterId,
          payment,
          data.userId,
          this.commonProvider.getCashMovementType(adminOrder.type),
          data.globalRegisterRef
        );
        await t.set(cashMovementRef, cashRegister);
      }
      return t.update(paymentRef.ref, {
        status: AdminPaymentStatus.PAY_COMPLETED,
        payMethod: data.paymentData.payMethod,
        tip: data.paymentData.tip ? data.paymentData.tip : null,
      });
    });
  }

  createAdminPaymentMovement(
    cashRegisterId,
    payment: AdminPayment,
    userId,
    type,
    globalRegisterRef,
    isDevolution?
  ) {
    let time = moment(payment.paymentDate);
    let date = moment(payment.paymentDate).format("YYYY-MM-DD HH:mm");
    let year = time.year();
    let month = time.month();
    let day = time.date();
    let dayOfWeek = time.weekday();
    let timeOfDay = time.format("HH:mm");
    return this.commonProvider.createMovement(
      cashRegisterId,
      userId,
      payment.total,
      type,
      date,
      year,
      month,
      day,
      dayOfWeek,
      timeOfDay,
      globalRegisterRef,
      payment.payMethod,
      payment,
      isDevolution
    );
  }

  nullOrderInvoice(data: {
    payment: AdminPayment;
    adminOrderId;
    cashRegisterId?: string;
    globalRegisterRef?: string;
    userId?: string;
  }) {
    let paymentRef = this.afs.doc(
      `adminPayments/${this.storeId}/payments/${data.payment.id}`
    ).ref;
    data.payment.status = AdminPaymentStatus.INVOICE_NULLED;
    return firebase.firestore().runTransaction(async (t) => {
      const orderRef = this.afs.doc<AdminOrder>(
        "adminOrders/" + this.storeId + "/orders/" + data.adminOrderId
      );
      let doc = await t.get(orderRef.ref);
      let adminOrder = doc.data() as AdminOrder;
      this.commonProvider.calculateAdminOrderTotal(adminOrder);
      if (data.payment.note) data.payment.note = data.payment.note;
      if (
        data.cashRegisterId &&
        data.payment.status == AdminPaymentStatus.PAY_COMPLETED
      ) {
        const cashMovementRef = this.afs
          .collection<AdminOrder>(
            "cashMovement/" + this.storeId + "/cashMovement/"
          )
          .ref.doc();
        let cashRegister = this.createAdminPaymentMovement(
          data.cashRegisterId,
          data.payment,
          data.userId,
          this.commonProvider.getCashMovementType(adminOrder.type),
          data.globalRegisterRef,
          true
        );
        await t.set(cashMovementRef, cashRegister);
      }
      t.update(orderRef.ref, {
        payment: data.payment,
        status: AdminOrderStatus.OPEN,
      });
      return t.update(paymentRef, {
        status: data.payment.status,
        note: data.payment.note ? data.payment.note : null,
      });
    });
  }

  nullTableInvoice(data: {
    payment: AdminPayment;
    adminOrderId;
    cashRegisterId?: string;
    globalRegisterRef?: string;
    userId?: string;
  }) {
    let paymentRef = this.afs.doc(
      `adminPayments/${this.storeId}/payments/${data.payment.id}`
    ).ref;
    data.payment.status = AdminPaymentStatus.INVOICE_NULLED;
    return firebase.firestore().runTransaction(async (t) => {
      const orderRef = this.afs.doc<AdminOrder>(
        "adminOrders/" + this.storeId + "/orders/" + data.adminOrderId
      );
      let doc = await t.get(orderRef.ref);
      let adminOrder = doc.data() as AdminTableOrder;
      adminOrder.items = this.itemProvider.groupSameItems(
        adminOrder.items,
        data.payment.items
      );
      let foundPayment = adminOrder.payments.find((p) => {
        return p.id == data.payment.id;
      });
      if (foundPayment) foundPayment.status = AdminPaymentStatus.INVOICE_NULLED;
      if (data.payment.note) foundPayment.note = data.payment.note;
      this.commonProvider.calculateAdminOrderTotal(adminOrder);
      if (
        data.cashRegisterId &&
        foundPayment.status == AdminPaymentStatus.PAY_COMPLETED
      ) {
        const cashMovementRef = this.afs
          .collection<AdminOrder>(
            "cashMovement/" + this.storeId + "/cashMovement/"
          )
          .ref.doc();
        let cashRegister = this.createAdminPaymentMovement(
          data.cashRegisterId,
          data.payment,
          data.userId,
          this.commonProvider.getCashMovementType(adminOrder.type),
          data.globalRegisterRef,
          true
        );
        await t.set(cashMovementRef, cashRegister);
      }
      await t.update(orderRef.ref, {
        payments: adminOrder.payments,
        items: adminOrder.items,
        subTotal: adminOrder.subTotal,
        total: adminOrder.total,
        totalDiscounts: adminOrder.totalDiscounts,
        totalCutlery: adminOrder.totalCutlery,
        totalArtisticCutlery: adminOrder.totalArtisticCutlery,
        status: this.tableStatus(adminOrder),
      });
      return t.update(paymentRef, {
        status: data.payment.status,
        note: data.payment.note ? data.payment.note : null,
      });
    });
  }

  nullAllTableInvoice(data: {
    adminOrderId;
    notes;
    cashRegisterId?: string;
    globalRegisterRef?: string;
    userId?: string;
  }) {
    return firebase.firestore().runTransaction(async (t) => {
      const orderRef = this.afs.doc<AdminOrder>(
        "adminOrders/" + this.storeId + "/orders/" + data.adminOrderId
      );
      let doc = await t.get(orderRef.ref);
      let adminOrder = doc.data() as AdminTableOrder;
      let paymentRef;
      let cashMovementRef;
      let note;
      for (let payment of adminOrder.payments) {
        adminOrder.items = this.itemProvider.groupSameItems(
          adminOrder.items,
          payment.items
        );
        note = data.notes.find((n) => {
          return n.InvoiceId == payment.invoice.InvoiceId;
        });
        if (note) payment.note = note;
        paymentRef = this.afs.doc(
          `adminPayments/${this.storeId}/payments/${payment.id}`
        ).ref;
        if (
          data.cashRegisterId &&
          payment.status == AdminPaymentStatus.PAY_COMPLETED
        ) {
          cashMovementRef = this.afs
            .collection<AdminOrder>(
              "cashMovement/" + this.storeId + "/cashMovement/"
            )
            .ref.doc();
          let cashRegister = this.createAdminPaymentMovement(
            data.cashRegisterId,
            payment,
            data.userId,
            this.commonProvider.getCashMovementType(adminOrder.type),
            data.globalRegisterRef,
            true
          );
          await t.set(cashMovementRef, cashRegister);
        }
        payment.status = AdminPaymentStatus.INVOICE_NULLED;
        await t.update(paymentRef, {
          status: payment.status,
          note: payment.note ? payment.note : null,
        });
      }
      let time = await this.generalProvider.getServerTime();
      let date = moment(time, "YYYY-MM-DD HH:mm").format("YYYY-MM-DD HH:mm");
      if (!adminOrder.reOpenedDates) adminOrder.reOpenedDates = [];
      adminOrder.reOpenedDates.push(date);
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

  tableStatus(adminOrder) {
    let allPaid;
    let allNulled;
    if (!adminOrder.items || !adminOrder.items.length) {
      if (adminOrder.payments && adminOrder.payments.length) {
        allPaid = true;
        allNulled = true;
        for (let payment of adminOrder.payments) {
          if (
            payment.status != Enums.AdminPaymentStatus.PAY_COMPLETED &&
            payment.status != Enums.AdminPaymentStatus.INVOICE_NULLED
          )
            allPaid = false;
          if (payment.status != Enums.AdminPaymentStatus.INVOICE_NULLED)
            allNulled = false;
        }
        if (allPaid) return Enums.AdminOrderStatus.PAYED;
        else if (allNulled) return Enums.AdminOrderStatus.OPEN;
        else return Enums.AdminOrderStatus.BILLED;
      } else {
        return Enums.AdminOrderStatus.EMPTY;
      }
    } else {
      return Enums.AdminOrderStatus.OPEN;
    }
  }
}
