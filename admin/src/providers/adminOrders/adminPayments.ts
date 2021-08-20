import { Injectable } from "@angular/core";
import { AngularFirestore } from "angularfire2/firestore";
import firebase from "firebase";
import { BehaviorSubject, Subscription } from "rxjs";
import { LogProvider } from "../log/log";
import { AdminPayment } from "../../models/adminPayment";
import { AdminOrder } from "../../models/adminOrder";
import { CommonCodeProvider } from "../common-code/common-code";
import * as Enums from "../../app/enums";
import { ERROR_CANT_PAY_ALL_CART } from "../errors";
import { AdminTableOrder } from "../../models/adminTableOrder";
import { GeneralProvider } from "../API/general/general";
import moment from "moment";
import { ItemProvider } from "../item/item";
import { AdminOrdersProvider } from "./adminOrders";
import { CashMovement } from "../../models/cashMovement";
import { CashRegisterGlobal } from "../../models/cashRegisterGlobal";
import { StoreProvider } from "../store/store";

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
    private itemProvider: ItemProvider,
    private adminOrdersProvider: AdminOrdersProvider,
    private storeProvider: StoreProvider,
  ) { }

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
            deliveryFee: paymentToSave.deliveryFee ? paymentToSave.deliveryFee : 0,
            status: Enums.AdminOrderStatus.BILLED,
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
          let status = this.adminOrdersProvider.tableStatus(adminOrder);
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
      if (adminOrder.type == Enums.AdminOrderType.TABLE) {
        adminOrder.payments.forEach((p) => {
          if (p.id == data.paymentData.id) {
            p.status = Enums.AdminPaymentStatus.PAY_COMPLETED;
            p.payMethod = data.paymentData.payMethod;
            if (data.paymentData.tip) p.tip = data.paymentData.tip;
            payment = p;
          }
        });
        await t.update(orderRef.ref, {
          payments: adminOrder.payments,
          status: this.adminOrdersProvider.tableStatus(adminOrder),
        });
      } else {
        adminOrder.payment.status = Enums.AdminPaymentStatus.PAY_COMPLETED;
        await t.update(orderRef.ref, {
          payment: adminOrder.payment,
          status: Enums.AdminOrderStatus.PAYED,
          cashRegisterGlobal: data.globalRegisterRef ? data.globalRegisterRef : null,
        });
      }
      if (data.cashRegisterId) {
        const cashMovementRef = this.afs
          .collection<AdminOrder>(
            "cashMovement/" + this.storeId + "/cashMovement/"
          )
          .ref.doc();
        let tableOrder: AdminTableOrder = null;
        if (data.adminOrderData.type == Enums.AdminOrderType.TABLE) {
          tableOrder = data.adminOrderData;
        }
        let cashRegister: CashMovement = this.createAdminPaymentMovement(
          data.cashRegisterId,
          payment,
          data.userId,
          this.commonProvider.getCashMovementType(adminOrder.type),
          data.globalRegisterRef,
          null,
          data.adminOrderData.delivery,
          tableOrder.servicePerson,
        );
        await t.set(cashMovementRef, cashRegister);
        if (data.adminOrderData.delivery || (tableOrder && tableOrder.servicePerson)) {
          const cashMovementRef2 = this.afs
            .collection<AdminOrder>(
              "cashMovement/" + this.storeId + "/cashMovement/"
            )
            .ref.doc();
          cashRegister.movementType = Enums.MovementType.WITHDRAWAL;
          cashRegister.isDevolution = true;
          await t.set(cashMovementRef2, cashRegister)
        }
      }
      return t.update(paymentRef.ref, {
        status: Enums.AdminPaymentStatus.PAY_COMPLETED,
        payMethod: data.paymentData.payMethod,
        tip: data.paymentData.tip ? data.paymentData.tip : null,
      });
    });
  }


  async transactionCreateDeliveryDebt(payment: AdminPayment, delivery) {
    let movementWithDrawal: any = await this.getMovementByPaymentId(payment.id, Enums.MovementType.WITHDRAWAL)
    let movementDelivery: any = await this.getMovementByPaymentId(payment.id, Enums.MovementType.DELIVERY);
    let store = this.storeProvider.getCurrent();
    if (!store.currentCashRegister) throw 'No hay caja abierta para realizar el cambio de deuda';
    else if (movementWithDrawal && movementWithDrawal.globalRegisterRef && store.currentCashRegister.id != movementWithDrawal.globalRegisterRef) throw 'La jornada en la que se realizo el pago ya se concreto'
    return firebase.firestore().runTransaction(async (t) => {
      let movementRef;
      let movementDeliveryRef = this.afs.doc(
        `cashMovement/${this.storeId}/cashMovement/` + movementDelivery.id
      );
      await t.update(movementDeliveryRef.ref, {
        delivery: delivery
      })
      if (movementWithDrawal) {
        movementRef = this.afs.doc(
          `cashMovement/${this.storeId}/cashMovement/` + movementWithDrawal.id
        );
        return t.update(movementRef.ref, {
          delivery: delivery
        })
      } else {
        movementRef = this.afs.collection(
          `cashMovement/${this.storeId}/cashMovement/`).ref.doc();
        movementDelivery.movementType = Enums.MovementType.WITHDRAWAL;
        movementDelivery.isDevolution = true;
        movementDelivery.delivery = delivery;
        return t.set(movementRef.ref, movementDelivery)
      }
    });
  }

  getMovementByPaymentId(paymentId, type) {
    const db = firebase.firestore();
    const collection = db.collection('cashMovement/' + this.storeId + '/cashMovement/');
    let query = collection.where('movement.id', '==', paymentId).where('movementType', '==', type);
    return new Promise((resolve, reject) => {
      query.get().then(snapshot => {
        if (snapshot.empty) {
          resolve(null);
        } else {
          snapshot.forEach(doc => {
            let movement = doc.data() as CashMovement;
            movement.id = doc.id;
            resolve(movement);
          });
        }
      });
    });
  }

  getAllInvoices() {
    let allInvoices = [];
    let invoice;
    const db = firebase.firestore();
    const collection = db.collection('adminPayments/' + this.storeId + '/payments/');
    const query = collection.orderBy('paymentDate', 'asc');
    return new Promise<Array<AdminPayment>>((resolve, reject) => {
      query.get().then(snapshot => {
        if (snapshot.empty) {
          resolve(null);
        } else {
          snapshot.forEach(doc => {
            invoice = doc.data() as AdminPayment;
            invoice.id = doc.id;
            allInvoices.push(invoice);
          });
          resolve(allInvoices);
        }
      });
    });
  }

  createAdminPaymentMovement(
    cashRegisterId,
    payment: AdminPayment,
    userId,
    type,
    globalRegisterRef,
    isDevolution?,
    delivery?,
    servicePerson?,
  ) {
    let time = this.generalProvider.getCalculatedTime();
    let date = this.generalProvider.getCalculatedTime().format("YYYY-MM-DD HH:mm");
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
      isDevolution,
      null,
      delivery,
      servicePerson,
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
    data.payment.status = Enums.AdminPaymentStatus.INVOICE_NULLED;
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
        data.payment.status == Enums.AdminPaymentStatus.PAY_COMPLETED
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
        status: Enums.AdminOrderStatus.OPEN,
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
    data.payment.status = Enums.AdminPaymentStatus.INVOICE_NULLED;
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
      if (foundPayment) foundPayment.status = Enums.AdminPaymentStatus.INVOICE_NULLED;
      if (data.payment.note) foundPayment.note = data.payment.note;
      this.commonProvider.calculateAdminOrderTotal(adminOrder);
      if (
        data.cashRegisterId &&
        foundPayment.status == Enums.AdminPaymentStatus.PAY_COMPLETED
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
        status: this.adminOrdersProvider.tableStatus(adminOrder),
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
          payment.status == Enums.AdminPaymentStatus.PAY_COMPLETED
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
        payment.status = Enums.AdminPaymentStatus.INVOICE_NULLED;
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
        status: Enums.AdminOrderStatus.OPEN,
        reOpened: true,
        reOpenedDates: adminOrder.reOpenedDates,
      });
    });
  }
}
