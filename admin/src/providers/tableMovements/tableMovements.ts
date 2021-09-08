<<<<<<< HEAD
import { Injectable } from '@angular/core';
import { AngularFirestore, AngularFirestoreCollection } from "angularfire2/firestore";
import firebase from 'firebase';
import moment from 'moment';
import { BehaviorSubject } from 'rxjs';
import * as Enums from '../../app/enums';
import { CashConfirmation } from '../../models/cashConfirmation';
import { Order } from '../../models/order';
import { Store } from '../../models/store';
import { TableOpening } from "../../models/tableOpening";
import { TableOpeningFamily } from '../../models/tableOpeningFamily';
import { OrderProvider } from "../../providers/order/order";
import { GeneralProvider } from '../API/general/general';
import { CommonCodeProvider } from '../common-code/common-code';
import { SoundsProvider } from '../sounds/sounds';
import { StoreProvider } from '../store/store';


=======
import { Injectable } from "@angular/core";
import {
  AngularFirestore,
  AngularFirestoreCollection,
} from "angularfire2/firestore";
import { TableOpening } from "../../models/tableOpening";
import { OrderProvider } from "../../providers/order/order";
import { TableOpeningFamily } from "../../models/tableOpeningFamily";
import moment from "moment";
import { Store } from "../../models/store";
import { StoreProvider } from "../store/store";
import firebase from "firebase";
import { GeneralProvider } from "../API/general/general";
import { BehaviorSubject } from "rxjs";
import { SoundsProvider } from "../sounds/sounds";
import { CommonCodeProvider } from "../common-code/common-code";
import { CashConfirmation } from "../../models/cashConfirmation";
import * as Enums from "../../app/enums";
import { Order } from "../../models/order";
import { AdminOrder } from "../../models/adminOrder";
import { Payment } from "../../models/payment";
import { CashMovement } from "../../models/cashMovement";
>>>>>>> a6a20211c35a7b11adcc3db8c65be6ee395cfa25

@Injectable()
export class TableMovementsProvider {
  public storeId: string;
  private tableOpeningFamilyCollection: AngularFirestoreCollection<TableOpeningFamily>;
  private tableOpeningFamilyArray: Array<TableOpeningFamily>;
  public tableSubject: BehaviorSubject<Array<TableOpeningFamily>> =
    new BehaviorSubject<Array<TableOpeningFamily>>([]);
  private firstLoad: boolean = true;
  private rollBackHasWaiter: boolean;

  constructor(
    public afs: AngularFirestore,
    public orderProvider: OrderProvider,
    public storeProvider: StoreProvider,
    public generalProvider: GeneralProvider,
    public soundsProvider: SoundsProvider,
    public commonCodeProvider: CommonCodeProvider
  ) {}
  // find orders by userId, sort by created time
  init(storeId) {
    this.storeId = storeId;
<<<<<<< HEAD
    this.afs.collection<TableOpeningFamily>('tableOpeningFamily',
      ref => ref.where('storeId', '==', this.storeId)
        .where('closed', '==', false)).valueChanges().subscribe(res => {
          this.tableOpeningFamilyArray = res;
          this.tableSubject.next(this.tableOpeningFamilyArray);
          this.firstLoad = false;
        });
=======
    let now = this.generalProvider.getCalculatedTime();
    this.afs
      .collection<TableOpeningFamily>("tableOpeningFamily", (ref) =>
        ref.where("storeId", "==", this.storeId).where("closed", "==", false)
      )
      .valueChanges()
      .subscribe((res) => {
        this.tableOpeningFamilyArray = res;
        this.tableSubject.next(this.tableOpeningFamilyArray);
        this.firstLoad = false;
      });
>>>>>>> a6a20211c35a7b11adcc3db8c65be6ee395cfa25
  }

  all() {
    return this.tableOpeningFamilyCollection
      .snapshotChanges()
      .map((actions) => {
        return actions.map((a) => {
          const data = a.payload.doc.data() as TableOpeningFamily;
          const id = a.payload.doc.id;
          return { id, ...data };
        });
      });
  }

  addWaiter(tableOpeningFamily, waiter) {
    return this.afs
      .doc<TableOpeningFamily>("tableOpeningFamily/" + tableOpeningFamily.id)
      .update({
        waiter: waiter,
      });
  }

  updateTableCutlery(
    tableOpeningFamily: TableOpeningFamily,
    cutlery: number,
    artisticCutlery: number,
    artisticCutleryNumber: number,
    giftsQty: number
  ) {
    return this.afs
      .doc<TableOpeningFamily>("tableOpeningFamily/" + tableOpeningFamily.id)
      .update({
        cutlery: Number(cutlery),
        artisticCutlery: artisticCutlery,
        artisticCutleryNumber: artisticCutleryNumber,
        giftsQty: giftsQty,
      });
  }

  prepareForCashPayment(tableOpening: TableOpening) {
    tableOpening.surcharge = 0;
    tableOpening.discounts = [];
    tableOpening.discountAmmount = 0;
    tableOpening.propina = 0;
    tableOpening.tipAmount = null;
    tableOpening.tipPercentage = null;
  }

  calculateTotalToPay(
    tableOpening: TableOpening,
    hasActiveBookOrders: boolean
  ) {
    let totalToPay = 0;
    let totalToPayWithPropina = 0;
    for (let i = 0; i < tableOpening.orders.length; i++) {
      if (
        tableOpening.orders[i].items.length > 0 &&
        this.orderTaken(tableOpening.orders[i])
      ) {
        totalToPay = totalToPay + tableOpening.orders[i].items[0].total;
      }
    }
    if (totalToPay > 0 || hasActiveBookOrders) {
      if (
        this.storeProvider.getCurrent().cutlery &&
        tableOpening.culteryPriceAmount &&
        tableOpening.culteryPriceAmount > 0
      ) {
        let cutleryPrice = this.storeProvider.getCurrent().culteryPrice;
        tableOpening.cutleryPriceTotal = Number(
          (Number(cutleryPrice) * tableOpening.culteryPriceAmount).toFixed(2)
        );
        totalToPay += tableOpening.cutleryPriceTotal;
      } else {
        tableOpening.culteryPrice = 0;
      }
      if (
        tableOpening.artisticCutlery &&
        tableOpening.artisticCutleryNumber &&
        tableOpening.artisticCutleryNumber > 0
      ) {
        tableOpening.artisticCutleryTotal =
          tableOpening.artisticCutlery && tableOpening.artisticCutleryNumber
            ? Number(
                (
                  Number(tableOpening.artisticCutleryNumber) *
                  Number(tableOpening.artisticCutlery)
                ).toFixed(2)
              )
            : 0;
        totalToPay += tableOpening.artisticCutleryTotal;
      } else if (
        !tableOpening.artisticCutleryNumber ||
        tableOpening.artisticCutleryNumber <= 0
      ) {
        tableOpening.artisticCutleryTotal = 0;
      } else if (tableOpening.artisticCutleryTotal) {
        totalToPay += tableOpening.artisticCutleryTotal;
      }
      if (tableOpening.offerCupon) {
        let discountAmmount = 0;
        if (tableOpening.offerCupon.discountNumber) {
          discountAmmount = tableOpening.offerCupon.discountNumber;
        } else if (tableOpening.offerCupon.discountPercent) {
          discountAmmount =
            totalToPay * (tableOpening.offerCupon.discountPercent / 100);
        }
        tableOpening.discountAmmount = Math.min(totalToPay, discountAmmount);
        totalToPay = totalToPay - tableOpening.discountAmmount;
      }
    }
    totalToPayWithPropina = totalToPay;
    if (tableOpening.tipAmount) {
      tableOpening.propina = Number(tableOpening.tipAmount);
      totalToPayWithPropina = tableOpening.totalToPay + tableOpening.tipAmount;
    } else if (tableOpening.tipPercentage) {
      tableOpening.propina = Number(
        (tableOpening.totalToPay * (tableOpening.tipPercentage / 100)).toFixed(
          2
        )
      );
      totalToPayWithPropina = tableOpening.totalToPay + tableOpening.propina;
    }
    if (tableOpening.surcharge) {
      totalToPay += tableOpening.surcharge;
      totalToPayWithPropina += tableOpening.surcharge;
    }
    tableOpening.totalToPay = totalToPay;
    tableOpening.totalPaidByClient = totalToPayWithPropina;
    tableOpening.totalToPayWithPropina = totalToPayWithPropina;
    tableOpening.totalToPayWithSurcharge = totalToPay;
    if (tableOpening.discounts) {
      for (let discount of tableOpening.discounts) {
        tableOpening.totalPaidByClient -= discount.Amount;
        if (discount.Type == 1)
          tableOpening.totalToPayWithSurcharge -= discount.Amount;
      }
    }
    this.setToPositive(tableOpening);
    return tableOpening.totalToPay;
  }

  setToPositive(tableOpening) {
    if (tableOpening.totalToPay < 0) tableOpening.totalToPay = 0;
    if (tableOpening.totalPaidByClient < 0) tableOpening.totalPaidByClient = 0;
    if (tableOpening.totalToPayWithPropina < 0)
      tableOpening.totalToPayWithPropina = 0;
    if (tableOpening.totalToPayWithSurcharge < 0)
      tableOpening.totalToPayWithSurcharge = 0;
  }

  async calculateTotalToPayFamily(family: TableOpeningFamily) {
    let totalToPay = 0;
    let totalToPayWithPropina = 0;
    let totalPaidByClient = 0;
    let totalToPayWithSurcharge = 0;
    let propina = 0;
    await this.orderProvider.getFamilyOrders(family);
    let someonePayingForAll = family.tableOpenings.find((to) => {
      return to.payingForAll;
    });
    if (someonePayingForAll) {
      totalToPayWithPropina = someonePayingForAll.totalToPayWithPropina;
      totalToPay = someonePayingForAll.totalToPay;
      totalPaidByClient = someonePayingForAll.totalToPayWithPropina;
      totalToPayWithSurcharge = someonePayingForAll.totalToPay;
      propina = someonePayingForAll.propina;
      if (someonePayingForAll.discounts) {
        for (let discount of someonePayingForAll.discounts) {
          totalToPay -= discount.Amount;
          totalPaidByClient -= discount.Amount;
          if (discount.Type == 1) {
            totalToPayWithSurcharge -= discount.Amount;
          }
        }
      }
      someonePayingForAll.totalToPayWithSurcharge = totalToPayWithSurcharge;
      someonePayingForAll.totalPaidByClient = totalPaidByClient;
    }
    for (let tableOpening of family.tableOpenings) {
      if (family.artisticCutlery)
        tableOpening.artisticCutlery = Number(family.artisticCutlery);
      if (!tableOpening.paidByOther && !tableOpening.payingForAll) {
        totalToPay += this.calculateTotalToPay(
          tableOpening,
          family.hasActiveBookOrders
        );
        tableOpening.propina
          ? (totalToPayWithPropina += tableOpening.totalToPayWithPropina)
          : (totalToPayWithPropina += tableOpening.totalToPay);
        totalPaidByClient += tableOpening.totalPaidByClient
          ? tableOpening.totalPaidByClient
          : tableOpening.totalToPayWithPropina;
        totalToPayWithSurcharge += tableOpening.totalToPayWithSurcharge;
        propina += tableOpening.propina;
      }
      if (tableOpening.discountAmmount > 0) {
        family.discountAmmount = tableOpening.discountAmmount;
      }
    }
    family.totalToPayWithPropina = totalToPayWithPropina;
    family.totalToPay = totalToPay;
    family.totalPaidByClient = Number(totalPaidByClient.toFixed(2));
    family.propina = Number(propina.toFixed(2));
    family.totalToPayWithSurcharge = Number(totalToPayWithSurcharge.toFixed(2));
  }

  evaluateCulteryInFamily(family: TableOpeningFamily, tableOpening) {
    let tablesPaid = 0;
    let tablesPaidCount = 0;
    let tablesPaidArtisticCount = 0;
    family.tableOpenings.forEach((to) => {
      if (to.closed || to.isPayingFlow || to.confirmationCash || to.paymentId) {
        tablesPaid += to.culteryPriceAmount ? to.culteryPriceAmount : 1;
        tablesPaidCount++;
        if (family.artisticCutleryNumber && family.artisticCutleryNumber > 0)
          tablesPaidArtisticCount += to.artisticCutleryNumber;
      } else if (
        ((tableOpening && to.id != tableOpening.id) ||
          (!tableOpening && !family.hasActiveBookOrders)) &&
        (!to.orders || to.orders.length <= 0)
      ) {
        tablesPaidCount++;
      }
    });
    for (let to of family.tableOpenings) {
      if (
        (family.hasActiveBookOrders || (to.orders && to.orders.length > 0)) &&
        !to.closed &&
        !to.isPayingFlow &&
        !to.confirmationCash &&
        !to.paymentId
      ) {
        if (family.cutlery - tablesPaid > 0) {
          to.culteryPriceAmount =
            family.cutlery && family.cutlery > 0
              ? Number(
                  (
                    (family.cutlery - tablesPaid) /
                    (family.tableOpenings.length - tablesPaidCount)
                  ).toFixed(2)
                )
              : 0;
        } else {
          to.culteryPriceAmount = 0;
        }
        if (family.artisticCutleryNumber - tablesPaidArtisticCount > 0) {
          to.artisticCutleryNumber =
            family.artisticCutleryNumber && family.artisticCutleryNumber > 0
              ? Number(
                  (
                    (family.artisticCutleryNumber - tablesPaidArtisticCount) /
                    (family.tableOpenings.length - tablesPaidCount)
                  ).toFixed(2)
                )
              : 0;
        } else {
          to.artisticCutleryNumber = 0;
        }
      } else if (
        !to.closed &&
        !family.hasActiveBookOrders &&
        to.orders &&
        to.orders.length == 0
      ) {
        to.artisticCutleryNumber = 0;
        to.culteryPriceAmount = 0;
      }
    }
  }

  filterPendingConfirmation() {
    return this.tableOpeningFamilyArray.filter((f) => {
      return f.tableOpenings.filter((m) => {
        return m.confirmationCash && !m.cashPaymentConfirmed;
      });
    });
  }
  // GETS

  getFamilyInitiated() {
    return this.tableOpeningFamilyArray;
  }

  getFamilyById(id) {
    for (let f of this.tableOpeningFamilyArray) {
      if (f.id == id) return f;
    }
    return null;
  }

  getFamilyByIdSubscription(id) {
    return this.afs.collection("tableOpeningFamily").doc(id).valueChanges();
  }

  getTableOpeningFromFamily(fam, userId) {
    let found = null;
    if (fam) {
      found = fam.tableOpenings.find((to) => {
        return to.userId == userId && !to.closed;
      });
      if (!found) {
        found = fam.tableOpenings.filter((to) => {
          return to.userId == userId;
        });
        found = found.sort(function (a, b) {
          return a.openedAt > b.openedAt;
        })[0];
      }
    }
    return found;
  }

  orderCantBeAdded(tableOpening) {
    return (
      tableOpening.closed ||
      tableOpening.paymentId ||
      tableOpening.confirmationCash ||
      tableOpening.isPayingFlow
    );
  }

  getTableMovementsByDates(
    dateFrom: Number,
    dateTo: Number
  ): Promise<TableOpeningFamily[]> {
    this.storeId = this.storeProvider.getCurrent().id;
    return new Promise((resolve) => {
      let movements = [];
      firebase
        .firestore()
        .collection("tableOpeningFamily")
        .where("storeId", "==", this.storeId)
        .where("openedAtNumber", ">=", dateFrom)
        .where("openedAtNumber", "<=", dateTo)
        .orderBy("openedAtNumber", "desc")
        .get()
        .then((snapshot) => {
          snapshot.forEach((doc) => {
            let mov = doc.data();
            movements.push(mov);
          });
          resolve(movements);
        });
    });
  }

  getTableMovementsWithWaiter() {
    return this.afs
      .collection<TableOpeningFamily>("tableOpeningFamily", (ref) =>
        ref
          .where("storeId", "==", this.storeId)
          .where("closed", "==", false)
          .orderBy("waiter", "desc")
      )
      .snapshotChanges()
      .map((actions) => {
        return actions.map((a) => {
          const data = a.payload.doc.data() as TableOpeningFamily;
          const id = a.payload.doc.id;
          return { id, ...data };
        });
      });
  }

  getAllTableMovements(startDate?, endDate?) {
    let movement;
    let movements = [];
    let query = null;
    const db = firebase.firestore();
    const collection = db.collection("tableOpeningFamily");
    if (startDate && endDate)
      query = collection
        .where("storeId", "==", this.storeId)
        .orderBy("openedAt", "asc")
        .startAt(startDate)
        .endAt(endDate);
    else query = collection.where("storeId", "==", this.storeId);
    return new Promise<any[]>((resolve, reject) => {
      query.get().then((snapshot) => {
        snapshot.forEach((doc) => {
          movement = doc.data();
          movement.id = doc.id;
          movements.push(movement);
        });
        resolve(movements);
      });
    });
  }

  getTableMovementsFromWaiter(waiterId, startDate?, endDate?) {
    let movement;
    let movements = [];
    let query = null;
    const db = firebase.firestore();
    const collection = db.collection("tableOpeningFamily");
    if (startDate && endDate)
      query = collection
        .where("storeId", "==", this.storeId)
        .where("waiter.id", "==", waiterId)
        .orderBy("openedAt", "asc")
        .startAt(startDate)
        .endAt(endDate);
    else
      query = collection
        .where("storeId", "==", this.storeId)
        .where("waiter.id", "==", waiterId);
    return new Promise<any[]>((resolve, reject) => {
      query.get().then((snapshot) => {
        snapshot.forEach((doc) => {
          movement = doc.data();
          movement.id = doc.id;
          movements.push(movement);
        });
        resolve(movements);
      });
    });
  }

  getRollBackHasWaiter() {
    return this.rollBackHasWaiter;
  }

  orderTaken(order: Order) {
    return (
      order.status == Enums.orderStatus.Servido ||
      order.status == Enums.orderStatus.Preparando
    );
  }

  //SETS

  setTableFamilyReceipt(tableOpeningFam: TableOpeningFamily, batch) {
    let docRef = this.afs
      .collection("tableOpeningFamily")
      .doc(tableOpeningFam.id);
    batch.update(docRef.ref, {
      confirmationReceipt: false,
      receiptNumber: tableOpeningFam.receiptNumber,
    });
  }

  sendWaiter(tableOpeningFamily) {
    return this.afs
      .doc<TableOpeningFamily>("tableOpeningFamily/" + tableOpeningFamily.id)
      .update({
        waiterNeeded: false,
      });
  }

  /* 
  SCRIPT init openedAtNumber
  */
  initOpenedAtNumber() {
    console.log("--------- START BATCH INIT openedAtNumber ------------");
    firebase
      .firestore()
      .collection("tableOpeningFamily")
      .get()
      .then((resp) => {
        let batch = this.afs.firestore.batch();
        let count = 0;
        resp.docs.forEach((userDocRef) => {
          count++;
          batch.update(userDocRef.ref, {
            openedAtNumber: moment(
              userDocRef.data().openedAt,
              "YYYY-MM-DD HH:mm"
            ).unix(),
          });
          if (count == 500) {
            batch.commit().catch((err) => console.error(err));
            batch = this.afs.firestore.batch();
            count = 0;
          }
        });
        batch.commit().catch((err) => console.error(err));
      });
    console.log("--------- END BATCH INIT openedAtNumber ------------");
  }

  updateFirebaseIdTableOpeningPayment(data: {
    paymentId;
    familyId;
    toId;
    cashRegisterId?: string;
    globalRegisterRef?: string;
    userId?: string;
  }) {
    return firebase.firestore().runTransaction((t) => {
      const tFReference = this.afs.doc<TableOpeningFamily>(
        "tableOpeningFamily/" + data.familyId
      );
      return t.get(tFReference.ref).then(async (doc) => {
        let tableFamily: any = doc.data();
        await this.calculateTotalToPayFamily(tableFamily);
        for (let to of tableFamily.tableOpenings) {
          if (to.id == data.toId) {
            to.paymentId = data.paymentId;
            to.payingForAll = false;
            to.paidByOther = false;
            to.payWithPOS = false;
            if (data.cashRegisterId) {
              const cashMovementRef = this.afs
                .collection<CashMovement>(
                  "cashMovement/" + this.storeId + "/cashMovement/"
                )
                .ref.doc();
              let cashRegister = this.createMenooPaymentMovement(
                data.cashRegisterId,
                to.totalPaidByClient,
                data.paymentId,
                data.userId,
                Enums.MovementType.MENOO_TABLE,
                data.globalRegisterRef,
                false
              );
              await t.set(cashMovementRef, cashRegister);
            }
          }
        }
        return t.update(tFReference.ref, {
          tableOpenings: tableFamily.tableOpenings,
        });
      });
    });
  }

  updateCancelTableOpeningFamilyStatus(tFId){
    return firebase.firestore().runTransaction(t=>{
      const tFReference = this.afs.doc<TableOpeningFamily>('tableOpeningFamily/' + tFId);
      return t.get(tFReference.ref)
      .then(async doc=>{
        let tableFamily: any = doc.data();
        for (let i = 0; i < tableFamily.tableOpenings.length; i++) {
          const tableOpening = tableFamily.tableOpenings[i];
          for (let n = 0; n < tableOpening.orders.length; n++) {
            const order = tableOpening.orders[n];
            order.status = Enums.orderStatus.Reembolsado;
          }
        }
        t.update(tFReference.ref, {
          tableOpenings: tableFamily.tableOpenings
        });
      });
    });
  }

  //TRANSACTIONS 

  changeTableTransaction(
    date,
    store: Store,
    tableNumChange,
    tableNumOriginal,
    famId,
    incremental
  ) {
    // running the transaction
    return firebase.firestore().runTransaction((t) => {
      const documentReference = this.afs.doc<Store>("stores/" + store.id);
      return t
        .get(documentReference.ref)
        .then((doc) => {
          let store = doc.data();
          let tableChange = store.tables.find((t) => {
            return t.numberId == tableNumChange;
          });
          let tableOriginal = store.tables.find((t) => {
            return t.numberId == tableNumOriginal;
          });
          tableChange.isBusy = true;
          tableChange.hasMovement = true;
          tableChange.hasWaiter = tableOriginal.hasWaiter;
          if (tableOriginal.mailWaiter) {
            tableChange.mailWaiter = tableOriginal.mailWaiter;
          }
          tableOriginal.isBusy = false;
          tableOriginal.hasMovement = false;
          tableOriginal.hasWaiter = false;
          return t.update(documentReference.ref, {
            updatedAt: incremental,
            tables: store.tables,
          });
        })
        .then((t) => {
          const famReference = this.afs.doc<TableOpeningFamily>(
            "tableOpeningFamily/" + famId
          );
          t.update(famReference.ref, {
            tableNumberId: tableNumChange,
          });
        });
    });
  }

  closeTableOpeningTransaction(tableOpeningFamily: TableOpeningFamily) {
    // running the transaction
<<<<<<< HEAD
    return firebase.firestore().runTransaction(t => {
      const tFReference = this.afs.doc<TableOpeningFamily>('tableOpeningFamily/' + tableOpeningFamily.id)
      return t.get(tFReference.ref)
        .then(doc => {
          let tableFamily: any = doc.data();
          let tableOp
          let closedAt = this.generalProvider.getCalculatedTime().format('YYYY-MM-DD HH:mm');
          for (let to of tableOpeningFamily.tableOpenings) {
            to.closed = true;
            to.closedAt = closedAt;
            tableOp = tableFamily.tableOpenings.find(top => {
              return top.id == to.id;
            })
            if (tableOp && tableOp.paymentId) to.paymentId = tableOp.paymentId;
          }
          return this.calculateTotalToPayFamily(tableOpeningFamily).then(async res => {
            await t.update(tFReference.ref, {
=======
    return firebase.firestore().runTransaction((t) => {
      const tFReference = this.afs.doc<TableOpeningFamily>(
        "tableOpeningFamily/" + tableOpeningFamily.id
      );
      return t.get(tFReference.ref).then((doc) => {
        let tableFamily: any = doc.data();
        let tableOp;
        let closedAt = this.generalProvider
          .getCalculatedTime()
          .format("YYYY-MM-DD HH:mm");
        for (let to of tableOpeningFamily.tableOpenings) {
          to.closed = true;
          to.closedAt = closedAt;
          tableOp = tableFamily.tableOpenings.find((top) => {
            return top.id == to.id;
          });
          if (tableOp && tableOp.paymentId) to.paymentId = tableOp.paymentId;
        }
        return this.calculateTotalToPayFamily(tableOpeningFamily).then(
          (res) => {
            return t.update(tFReference.ref, {
>>>>>>> a6a20211c35a7b11adcc3db8c65be6ee395cfa25
              closedAt: closedAt,
              closed: true,
              tableOpenings: tableOpeningFamily.tableOpenings,
              totalToPay: tableOpeningFamily.totalToPay,
              totalToPayWithPropina: tableOpeningFamily.totalToPayWithPropina,
              totalPaidByClient: tableOpeningFamily.totalPaidByClient
                ? tableOpeningFamily.totalPaidByClient
                : tableOpeningFamily.totalToPayWithPropina,
              totalToPayWithSurcharge:
                tableOpeningFamily.totalToPayWithSurcharge,
              propina:
                tableOpeningFamily.totalToPayWithPropina -
                tableOpeningFamily.totalToPay,
            });
<<<<<<< HEAD
            let printRef = this.afs.collection('printEvent').ref.doc();
            await t.set(printRef, {
              event: Enums.PrintEvents.TABLE_CLOSED,
              entityId: tableOpeningFamily.id,
              entityIdArray: null,
              read: false,
            })
            return t;
          })
        });
=======
          }
        );
      });
>>>>>>> a6a20211c35a7b11adcc3db8c65be6ee395cfa25
    });
  }

  rollBackcloseTableOpeningTransaction(tableOpeningFamily: TableOpeningFamily) {
    // running the transaction
    return firebase.firestore().runTransaction((t) => {
      const tFReference = this.afs.doc<TableOpeningFamily>(
        "tableOpeningFamily/" + tableOpeningFamily.id
      );
      return t.get(tFReference.ref).then((doc) => {
        let tableFamily = doc.data();
        let closedAt = this.generalProvider
          .getCalculatedTime()
          .format("YYYY-MM-DD HH:mm");
        for (let to of tableOpeningFamily.tableOpenings) {
          to.closed = false;
          to.closedAt = "";
        }
        return t.update(tFReference.ref, {
          closedAt: closedAt,
          closed: true,
          tableOpenings: tableFamily.tableOpenings,
        });
      });
    });
  }

  transactionCloseTableOpeningCash(data: {
    family: TableOpeningFamily;
    tOpening: TableOpening;
    paymentId;
    closed;
    isPOs;
    cashRegisterId?: string;
    globalRegisterRef?: string;
    userId?: string;
  }) {
    // running the transaction
<<<<<<< HEAD
    return firebase.firestore().runTransaction(t => {
      const documentReference = this.afs.doc<TableOpeningFamily>('tableOpeningFamily/' + family.id);
      return t.get(documentReference.ref)
        .then(doc1 => {
          let mom = this.generalProvider.getCalculatedTime();
          let closedAt = mom.format("DD-MM-YYYY HH:mm");
          let name;
          let family: any = doc1.data();
          let changeHost = family.hostUserId == tOpening.userId;
          name = tOpening.userName ? this.commonCodeProvider.capitalize(tOpening.userName) : ' un usuario';
          family.activityLog.push({
            date: Date.now(),
            message: mom.format('HH:mm') + ' ' + name + ' ha cerrado su mesa.',
            type: "paidLeft"
          });
          family.tableOpenings = family.tableOpenings.filter(to => {
            return to.id != tOpening.id;
          });
          family.tableOpenings.push(tOpening);
          return this.calculateTotalToPayFamily(family).then(async res => {
            if (closed) {
              family.closedAt = closedAt;
              family.closed = closed;
            }
            for (let to of family.tableOpenings) {
              if (to.id == tOpening.id) {
                to.closed = true;
                to.closedAt = closedAt;
                to.confirmationCash = false;
                to.cashPaymentConfirmed = true;
                to.payMethod = isPOs ? Enums.PaymentMethod.POS : Enums.PaymentMethod.EFECTIVO;
                to.paymentId = paymentId;
              }
              if (tOpening.payingForAll && !to.closed && to.paidByOther) {
                to.closed = true;
                to.closedAt = closedAt;
                to.paymentId = paymentId;
              } else if (!closed && to.id != tOpening.id && !to.closed && changeHost) {
                family.hostUserId = to.userId;
              }
            }
            let data = JSON.parse(JSON.stringify(family));
            await t.update(documentReference.ref, data);
            let printRef = this.afs.collection('printEvent').ref.doc();
            await t.set(printRef, {
              event: Enums.PrintEvents.TABLE_CLOSED,
              entityId: family.id,
              entityIdArray: null,
              read: false,
            })
            return family;
          });
        });
    })
=======
    return firebase.firestore().runTransaction(async (t) => {
      const documentReference = this.afs.doc<TableOpeningFamily>(
        "tableOpeningFamily/" + data.family.id
      );
      let doc1 = await t.get(documentReference.ref);
      let mom = this.generalProvider.getCalculatedTime();
      let closedAt = mom.format("DD-MM-YYYY HH:mm");
      let name;
      let family: any = doc1.data();
      let changeHost = family.hostUserId == data.tOpening.userId;
      name = data.tOpening.userName
        ? this.commonCodeProvider.capitalize(data.tOpening.userName)
        : " un usuario";
      family.activityLog.push({
        date: Date.now(),
        message: mom.format("HH:mm") + " " + name + " ha cerrado su mesa.",
        type: "paidLeft",
      });
      family.tableOpenings = family.tableOpenings.filter((to) => {
        return to.id != data.tOpening.id;
      });
      family.tableOpenings.push(data.tOpening);
      await this.calculateTotalToPayFamily(family);
      if (closed) {
        family.closedAt = closedAt;
        family.closed = closed;
      }
      for (let to of family.tableOpenings) {
        if (to.id == data.tOpening.id) {
          to.closed = true;
          to.closedAt = closedAt;
          to.confirmationCash = false;
          to.cashPaymentConfirmed = true;
          to.payMethod = data.isPOs
            ? Enums.PaymentMethod.POS
            : Enums.PaymentMethod.EFECTIVO;
          to.paymentId = data.paymentId;
        }
        if (data.tOpening.payingForAll && !to.closed && to.paidByOther) {
          to.closed = true;
          to.closedAt = closedAt;
          to.paymentId = data.paymentId;
        } else if (
          !closed &&
          to.id != data.tOpening.id &&
          !to.closed &&
          changeHost
        ) {
          family.hostUserId = to.userId;
        }
      }
      if (data.cashRegisterId) {
        const cashMovementRef = this.afs
          .collection<CashMovement>(
            "cashMovement/" + this.storeId + "/cashMovement/"
          )
          .ref.doc();
        let cashRegister = this.createMenooPaymentMovement(
          data.cashRegisterId,
          data.tOpening.totalPaidByClient,
          data.paymentId,
          data.userId,
          Enums.MovementType.MENOO_TABLE,
          data.globalRegisterRef,
          false
        );
        await t.set(cashMovementRef, cashRegister);
      }
      let dataToSave = JSON.parse(JSON.stringify(family));
      t.update(documentReference.ref, dataToSave);
      return family;
    });
  }

  createMovementRefund(data: {
    cashRegisterId: string;
    total: number;
    payment;
    userId: string;
    globalRegisterRef: string;
  }) {
    let cashRegister = this.createMenooPaymentMovement(
      data.cashRegisterId,
      data.total,
      data.payment,
      data.userId,
      Enums.MovementType.MENOO_TABLE,
      data.globalRegisterRef,
      true,
    );
    return this.afs
      .collection<CashMovement>(
        "cashMovement/" + this.storeProvider.getCurrent().id + "/cashMovement/"
      )
      .add(cashRegister);
  }

  createMenooPaymentMovement(
    cashRegisterId,
    total: number,
    paymentId: string,
    userId,
    type,
    globalRegisterRef,
    isDevolution?
  ) {
    let time = this.generalProvider.getCalculatedTime();
    let date = this.generalProvider
      .getCalculatedTime()
      .format("YYYY-MM-DD HH:mm");
    let year = time.year();
    let month = time.month();
    let day = time.date();
    let dayOfWeek = time.weekday();
    let timeOfDay = time.format("HH:mm");
    return this.commonCodeProvider.createMovement(
      cashRegisterId,
      userId,
      total,
      type,
      date,
      year,
      month,
      day,
      dayOfWeek,
      timeOfDay,
      globalRegisterRef,
      { cash: true },
      null,
      isDevolution,
      paymentId
    );
>>>>>>> a6a20211c35a7b11adcc3db8c65be6ee395cfa25
  }

  transactionRejectCash(tableOpening, tableOpeningFamily, confirmationCash) {
    return firebase.firestore().runTransaction((t) => {
      const documentReference = this.afs.doc<TableOpeningFamily>(
        "tableOpeningFamily/" + tableOpeningFamily.id
      );
      return t
        .get(documentReference.ref)
        .then((doc) => {
          let family = doc.data();
          let toToModify;
          let addPaidByOther;
          family.tableOpenings.forEach((to) => {
            if (to.id == tableOpening.id) {
              to.confirmationCash = false;
              to.cashPaymentConfirmed = false;
              if (to.payWithPOS) to.payWithPOS = false;
              toToModify = to;
            } else if (to.payingForAll) {
              addPaidByOther = true;
            }
          });
          if (addPaidByOther) toToModify.paidByOther = true;
          return t.update(documentReference.ref, {
            tableOpenings: family.tableOpenings,
          });
        })
        .then((t) => {
          let confirmReference = this.afs
            .collection(
              "cashConfirmations/" +
                tableOpeningFamily.storeId +
                "/cashConfirmations/"
            )
            .doc(confirmationCash.id);
          return t.delete(confirmReference.ref);
        });
    });
  }

  evaluateIfClose(family, userId, paidForAll) {
    let closed = true;
    for (let to of family.tableOpenings) {
      closed =
        closed &&
        (to.userId == userId ||
          to.closed ||
          (paidForAll && to.paidByOther) ||
          !to.orders ||
          to.orders.length == 0);
    }
    return closed;
  }

  transactionFreeTable(family, busy, hasWaiter) {
    return firebase.firestore().runTransaction((t) => {
      const storeReference = this.afs.doc<Store>("stores/" + family.storeId);
      return t.get(storeReference.ref).then((doc) => {
        let storeT = doc.data();
        let table = storeT.tables.find((t) => {
          return t.numberId == family.tableNumberId;
        });
        table.isBusy = busy;
        table.hasMovement = busy;
        this.rollBackHasWaiter = table.hasWaiter;
        table.hasWaiter = hasWaiter;
        return t.update(storeReference.ref, {
          tables: storeT.tables,
        });
      });
    });
  }

  transactionFreeTableByNumber(numberId, busy, hasMovement) {
    return firebase.firestore().runTransaction((t) => {
      const storeReference = this.afs.doc<Store>("stores/" + this.storeId);
      return t.get(storeReference.ref).then((doc) => {
        let storeT = doc.data();
        let table = storeT.tables.find((t) => {
          return t.numberId == numberId;
        });
        table.isBusy = busy;
        table.hasMovement = hasMovement;
        table.hasWaiter = false;
        return t.update(storeReference.ref, {
          tables: storeT.tables,
        });
      });
    });
  }

  batchSendOrdersToServedFam(tableOpeningFamily) {
    let batch = this.afs.firestore.batch();
    for (let to of tableOpeningFamily.tableOpenings) {
      this.batchSendPendingToServed(batch, to.orders);
    }
    return batch.commit();
  }

  batchExecuteConfirmationCash(cashId: string, orders) {
    let batch = this.afs.firestore.batch();
    this.batchConfirmationCash(batch, cashId);
    this.batchSendPendingToServed(batch, orders);
    return batch.commit();
  }

  batchConfirmationCash(batch, cashId) {
    let cashRef = this.afs.doc<CashConfirmation>(
      "cashConfirmations/" + this.storeId + "/cashConfirmations/" + cashId
    );
    return batch.delete(cashRef.ref);
  }

  deleteBrokenConfirmation(cashId) {
    let batch = this.afs.firestore.batch();
    this.batchConfirmationCash(batch, cashId);
    return batch.commit();
  }

  batchSendPendingToServed(batch, orders) {
    let orderRef;
    this.commonCodeProvider.cancelPendingOrders(orders);
    let order;
    if (orders && orders.length > 0) {
      for (let i = 0; i < orders.length; i++) {
        order = orders[i];
        orderRef = this.afs.doc<Order>("orders/" + order.id);
        batch.update(orderRef.ref, order);
      }
    }
    return batch;
  }

  // DO THIS NEXT TWO TOGETHER
  setTableOpeningCashConfirmed(tableOpening: TableOpening, batch) {
    let docRef = this.afs.collection("tableOpenings").doc(tableOpening.id);
    batch.update(docRef.ref, {
      cashPaymentConfirmed: true,
      confirmationCash: false,
    });
  }

  removePayForAll(tf: TableOpeningFamily) {
    // running the transaction
    return firebase.firestore().runTransaction((t) => {
      const tFReference = this.afs.doc<TableOpeningFamily>(
        "tableOpeningFamily/" + tf.id
      );
      return t.get(tFReference.ref).then((doc) => {
        let tableFamily: any = doc.data();
        let payingForAll = tableFamily.tableOpenings.find((to) => {
          return to.payingForAll;
        });
        if (
          payingForAll &&
          !payingForAll.closed &&
          !payingForAll.confirmationCash &&
          !payingForAll.isPayingFlow
        ) {
          for (let to of tableFamily.tableOpenings) {
            if (to.payingForAll) to.payingForAll = false;
            if (to.paidByOther) to.paidByOther = false;
          }
        }
        t.update(tFReference.ref, {
          tableOpenings: tableFamily.tableOpenings,
        });
        return tableFamily;
      });
    });
  }

  flagTableAsPending(tf: TableOpeningFamily) {
    // running the transaction
    return firebase.firestore().runTransaction((t) => {
      const tFReference = this.afs.doc<TableOpeningFamily>(
        "tableOpeningFamily/" + tf.id
      );
      return t.get(tFReference.ref).then((doc) => {
        let tableFamily: any = doc.data();
        let closedAt = this.generalProvider
          .getCalculatedTime()
          .format("YYYY-MM-DD HH:mm");
        for (let to of tableFamily.tableOpenings) {
          to.closed = true;
          to.closedAt = closedAt;
        }
        tableFamily = tf;
        return this.calculateTotalToPayFamily(tableFamily).then((res) => {
          return t.update(tFReference.ref, {
            pending: true,
            closedAt: closedAt,
            closed: true,
            tableOpenings: tableFamily.tableOpenings,
            totalToPay: tableFamily.totalToPay,
            totalToPayWithPropina: tableFamily.totalToPayWithPropina,
            totalPaidByClient: tableFamily.totalPaidByClient,
            propina: tableFamily.totalToPayWithPropina - tableFamily.totalToPay,
          });
        });
      });
    });
  }

  addPendingTable(tf: TableOpeningFamily) {
    return firebase
      .firestore()
      .doc("pendingTables/" + this.storeId)
      .collection("pending")
      .add({
        family: tf,
        pending: true,
      });
  }

  resolvePending(pendingMovId) {
    return firebase
      .firestore()
      .doc("pendingTables/" + this.storeId)
      .collection("pending")
      .doc(pendingMovId)
      .update({
        pending: false,
      });
  }

  updateGuestQty(tableOpeningFamily: TableOpeningFamily) {
    return this.afs
      .doc<TableOpeningFamily>("tableOpeningFamily/" + tableOpeningFamily.id)
      .update({
        guestQuantity: Number(tableOpeningFamily.guestQuantity),
      });
  }
}
