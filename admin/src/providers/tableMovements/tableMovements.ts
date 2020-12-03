import { Injectable } from '@angular/core';
import { AngularFirestore, AngularFirestoreCollection } from "angularfire2/firestore";
import { TableOpening } from "../../models/tableOpening";
import { OrderProvider } from "../../providers/order/order";
import { TableOpeningFamily } from '../../models/tableOpeningFamily';
import moment from 'moment';
import { Store } from '../../models/store';
import { StoreProvider } from '../store/store';
import firebase from 'firebase';
import { GeneralProvider } from '../API/general/general';
import { BehaviorSubject } from 'rxjs';
import { SoundsProvider } from '../sounds/sounds';
import { CommonCodeProvider } from '../common-code/common-code';
import { CashConfirmation } from '../../models/cashConfirmation';
import * as Enums from '../../app/enums';
import { Order } from '../../models/order';
import { ERROR_TRANSACTION_TABLE_BUSY } from '../errors';
import { ActivityLog } from '../../models/activityLog';



@Injectable()
export class TableMovementsProvider {
  public storeId: string;
  private tableOpeningFamilyCollection: AngularFirestoreCollection<TableOpeningFamily>;
  private tableOpeningFamilyArray: Array<TableOpeningFamily>;
  public tableSubject: BehaviorSubject<Array<TableOpeningFamily>> = new BehaviorSubject<Array<TableOpeningFamily>>([]);
  private firstLoad: boolean = true;
  private rollBackHasWaiter: boolean;


  constructor(public afs: AngularFirestore, public orderProvider: OrderProvider,
    public storeProvider: StoreProvider, public generalProvider: GeneralProvider, public soundsProvider: SoundsProvider,
    public commonCodeProvider: CommonCodeProvider) {

  }
  // find orders by userId, sort by created time
  init(storeId) {
    this.storeId = storeId;
    let now = this.generalProvider.getCalculatedTime();
    this.afs.collection<TableOpeningFamily>('tableOpeningFamily',
      ref => ref.where('storeId', '==', this.storeId)
        .where('closed', '==', false)).valueChanges().subscribe(res => {
          this.tableOpeningFamilyArray = res;
          this.tableSubject.next(this.tableOpeningFamilyArray);
          this.firstLoad = false;
        });
  }

  all() {
    return this.tableOpeningFamilyCollection.snapshotChanges().map(actions => {
      return actions.map(a => {
        const data = a.payload.doc.data() as TableOpeningFamily;
        const id = a.payload.doc.id;
        return { id, ...data };
      });
    });
  }

  addWaiter(tableOpeningFamily) {
    return this.afs.doc<TableOpeningFamily>('tableOpeningFamily/' + tableOpeningFamily.id).update({
      waiter: tableOpeningFamily.waiter,
    });
  }

  updateTableCutlery(tableOpeningFamily: TableOpeningFamily, cutlery: number, artisticCutlery: number, artisticCutleryNumber: number) {
    return this.afs.doc<TableOpeningFamily>('tableOpeningFamily/' + tableOpeningFamily.id).update({
      cutlery: Number(cutlery),
      artisticCutlery: artisticCutlery,
      artisticCutleryNumber: artisticCutleryNumber,
    });
  }

  calculateTotalToPay(tableOpening: TableOpening, hasActiveBookOrders: boolean) {
    let totalToPay = 0;
    for (let i = 0; i < tableOpening.orders.length; i++) {
      if (tableOpening.orders[i].items.length > 0 && this.orderTaken(tableOpening.orders[i])) {
        totalToPay = totalToPay + tableOpening.orders[i].items[0].total;
      }
    }
    if (totalToPay > 0 || hasActiveBookOrders) {
      if (this.storeProvider.getCurrent().cutlery && tableOpening.culteryPriceAmount && tableOpening.culteryPriceAmount > 0) {
        let cutleryPrice = this.storeProvider.getCurrent().culteryPrice;
        tableOpening.cutleryPriceTotal = Number((Number(cutleryPrice) * tableOpening.culteryPriceAmount).toFixed(2));
        totalToPay += tableOpening.cutleryPriceTotal;
      } else {
        tableOpening.culteryPrice = 0;
      }
      if (tableOpening.artisticCutlery && tableOpening.artisticCutleryNumber && tableOpening.artisticCutleryNumber > 0) {
        tableOpening.artisticCutleryTotal = tableOpening.artisticCutlery && tableOpening.artisticCutleryNumber ? Number((Number(tableOpening.artisticCutleryNumber) * Number(tableOpening.artisticCutlery)).toFixed(2)) : 0;
        totalToPay += tableOpening.artisticCutleryTotal;
      } else if (!tableOpening.artisticCutleryNumber || tableOpening.artisticCutleryNumber <= 0) {
        tableOpening.artisticCutleryTotal = 0;
      } else if (tableOpening.artisticCutleryTotal) {
        totalToPay += tableOpening.artisticCutleryTotal;
      }
      if (tableOpening.offerCupon) {
        let discountAmmount = 0;
        if (tableOpening.offerCupon.discountNumber) {
          discountAmmount = tableOpening.offerCupon.discountNumber;
        } else if (tableOpening.offerCupon.discountPercent) {
          discountAmmount = totalToPay * (tableOpening.offerCupon.discountPercent / 100);
        }
        tableOpening.discountAmmount = Math.min(totalToPay, discountAmmount);
        totalToPay = totalToPay - tableOpening.discountAmmount;
      }
      if (totalToPay < 0) {
        totalToPay = 0;
      }
    }
    tableOpening.totalToPayWithPropina = totalToPay;
    if (tableOpening.tipAmount) {
      tableOpening.propina = Number(tableOpening.tipAmount);
      tableOpening.totalToPayWithPropina = tableOpening.totalToPay + tableOpening.tipAmount;
    } else if (tableOpening.tipPercentage) {
      tableOpening.propina = Number((tableOpening.totalToPay * (tableOpening.tipPercentage / 100)).toFixed(2));
      tableOpening.totalToPayWithPropina = tableOpening.totalToPay + tableOpening.propina;
    }
    tableOpening.totalPaidByClient = tableOpening.totalToPayWithPropina;
    if (tableOpening.surcharge) tableOpening.totalPaidByClient += tableOpening.surcharge;
    tableOpening.totalToPay = totalToPay;
    tableOpening.totalToPayWithSurcharge = totalToPay;
    if (tableOpening.discounts) {
      for (let discount of tableOpening.discounts) {
        tableOpening.totalToPay -= discount.Amount;
        tableOpening.totalToPayWithPropina -= discount.Amount;
        tableOpening.totalPaidByClient -= discount.Amount;
        if (discount.Type == 1) tableOpening.totalToPayWithSurcharge -= discount.Amount;
      }
    }
    return tableOpening.totalToPay;
  }

  calculateTotalToPayFamily(family: TableOpeningFamily) {
    let totalToPay = 0;
    let totalToPayWithPropina = 0;
    let totalPaidByClient = 0;
    let totalToPayWithSurcharge = 0;
    let propina = 0;
    let someonePayingForAll = family.tableOpenings.find(to => {
      return to.payingForAll;
    });
    if (someonePayingForAll) {
      totalToPayWithPropina = someonePayingForAll.totalToPayWithPropina;
      totalToPay = someonePayingForAll.totalToPay;
      totalPaidByClient = someonePayingForAll.totalPaidByClient;
      totalToPayWithSurcharge = someonePayingForAll.totalToPayWithSurcharge;
      propina = someonePayingForAll.propina;
    }
    for (let tableOpening of family.tableOpenings) {
      if (family.artisticCutlery) tableOpening.artisticCutlery = Number(family.artisticCutlery);
      if (!tableOpening.paidByOther && !tableOpening.payingForAll) {
        totalToPay += this.calculateTotalToPay(tableOpening, family.hasActiveBookOrders);
        tableOpening.propina ? totalToPayWithPropina += tableOpening.totalToPayWithPropina : totalToPayWithPropina += tableOpening.totalToPay;
        totalPaidByClient += tableOpening.totalPaidByClient ? tableOpening.totalPaidByClient : tableOpening.totalToPayWithPropina;
        totalToPayWithSurcharge += tableOpening.totalToPayWithSurcharge;
        propina += tableOpening.propina;
      }
      if (tableOpening.discountAmmount > 0) { family.discountAmmount = tableOpening.discountAmmount; }
    }
    family.totalToPayWithPropina = totalToPayWithPropina;
    family.totalToPay = totalToPay;
    family.totalPaidByClient = Number((totalPaidByClient).toFixed(2));
    family.propina = Number((propina).toFixed(2));
    family.totalToPayWithSurcharge = Number((totalToPayWithSurcharge).toFixed(2));
  }

  evaluateCulteryInFamily(family: TableOpeningFamily, tableOpening) {
    let tablesPaid = 0;
    let tablesPaidCount = 0;
    let tablesPaidArtisticCount = 0;
    family.tableOpenings.forEach(to => {
      if (to.closed || to.isPayingFlow || to.confirmationCash || to.paymentId) {
        tablesPaid += to.culteryPriceAmount ? to.culteryPriceAmount : 1;
        tablesPaidCount++;
        if (family.artisticCutleryNumber && family.artisticCutleryNumber > 0) tablesPaidArtisticCount += to.artisticCutleryNumber;
      } else if (((tableOpening && to.id != tableOpening.id) || (!tableOpening && !family.hasActiveBookOrders)) &&
        (!to.orders || to.orders.length <= 0)) {
        tablesPaidCount++;
      }
    });
    for (let to of family.tableOpenings) {
      if ((family.hasActiveBookOrders || (to.orders && to.orders.length > 0)) && !to.closed && !to.isPayingFlow && !to.confirmationCash && !to.paymentId) {
        if ((family.cutlery - tablesPaid) > 0) {
          to.culteryPriceAmount = (family.cutlery && family.cutlery > 0) ? Number(((family.cutlery - tablesPaid) / ((family.tableOpenings.length) - tablesPaidCount)).toFixed(2)) : 0;
        } else {
          to.culteryPriceAmount = 0;
        }
        if ((family.artisticCutleryNumber - tablesPaidArtisticCount) > 0) {
          to.artisticCutleryNumber = (family.artisticCutleryNumber && family.artisticCutleryNumber > 0) ? Number(((family.artisticCutleryNumber - tablesPaidArtisticCount) / ((family.tableOpenings.length) - tablesPaidCount)).toFixed(2)) : 0;
        } else {
          to.artisticCutleryNumber = 0;
        }
      } else if (!to.closed && !family.hasActiveBookOrders && to.orders && to.orders.length == 0) {
        to.artisticCutleryNumber = 0;
        to.culteryPriceAmount = 0;
      }
    }
  }


  filterPendingConfirmation() {
    return this.tableOpeningFamilyArray.filter(f => {
      return f.tableOpenings.filter(m => {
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
    return this.afs.collection('tableOpeningFamily').doc(id).valueChanges();
  }

  getTableOpeningFromFamily(fam, userId) {
    let found = null;
    if (fam) {
      found = fam.tableOpenings.find(to => {
        return to.userId == userId && !to.closed;
      });
      if (!found) {
        found = fam.tableOpenings.filter(to => {
          return to.userId == userId;
        });
        found = found.sort(function(a, b) {
          return a.openedAt > b.openedAt
        })[0];
      }
    }
    return found;
  }

  orderCantBeAdded(tableOpening) {
    return tableOpening.closed || tableOpening.paymentId || tableOpening.confirmationCash || tableOpening.isPayingFlow;
  }


  getTableMovementsByDates(dateFrom: Number, dateTo: Number): Promise<TableOpeningFamily[]> {
    this.storeId = this.storeProvider.getCurrent().id;
    return new Promise((resolve) => {
      let movements = [];
      firebase.firestore().collection('tableOpeningFamily')
        .where('storeId', '==', this.storeId)
        .where('openedAtNumber', '>=', dateFrom)
        .where('openedAtNumber', '<=', dateTo)
        .orderBy('openedAtNumber', 'desc')
        .get().then(snapshot => {
          snapshot.forEach(doc => {
            let mov = doc.data();
            movements.push(mov);
          });
          resolve(movements);
        });
    });
  }

  getRollBackHasWaiter() {
    return this.rollBackHasWaiter;
  }

  orderTaken(order: Order) {
    return order.status == Enums.orderStatus.Servido || order.status == Enums.orderStatus.Preparando;
  }

  //SETS

  setTableFamilyReceipt(tableOpeningFam: TableOpeningFamily, batch) {
    let docRef = this.afs.collection('tableOpeningFamily').doc(tableOpeningFam.id);
    batch.update(docRef.ref, {
      confirmationReceipt: false,
      receiptNumber: tableOpeningFam.receiptNumber
    });
  }

  sendWaiter(tableOpeningFamily) {
    return this.afs.doc<TableOpeningFamily>('tableOpeningFamily/' + tableOpeningFamily.id).update({
      waiterNeeded: false,
    });
  }

  /* 
  SCRIPT init openedAtNumber
  */
  initOpenedAtNumber() {
    console.log('--------- START BATCH INIT openedAtNumber ------------')
    firebase.firestore().collection('tableOpeningFamily').get().then(resp => {
      let batch = this.afs.firestore.batch();
      let count = 0;
      resp.docs.forEach(userDocRef => {
        count++;
        batch.update(userDocRef.ref, { 'openedAtNumber': moment(userDocRef.data().openedAt, 'YYYY-MM-DD HH:mm').unix() });
        if (count == 500) {
          batch.commit().catch(err => console.error(err));
          batch = this.afs.firestore.batch();
          count = 0;
        }
      })
      batch.commit().catch(err => console.error(err));
    })
    console.log('--------- END BATCH INIT openedAtNumber ------------')
  }


  updateFirebaseIdTableOpeningPayment(paymentId, tfId, toId) {
    return firebase.firestore().runTransaction(t => {
      const tFReference = this.afs.doc<TableOpeningFamily>('tableOpeningFamily/' + tfId)
      return t.get(tFReference.ref)
        .then(doc => {
          let tableFamily: any = doc.data();
          for (let to of tableFamily.tableOpenings) {
            if (to.id == toId) {
              to.paymentId = paymentId;
              to.payingForAll = false;
              to.paidByOther = false;
            }
          }
          return this.orderProvider.getFamilyOrders(tableFamily).then(res => {
            this.calculateTotalToPayFamily(tableFamily);
            return t.update(tFReference.ref, {
              tableOpenings: tableFamily.tableOpenings
            });
          })
        });
    });
  }

  //TRANSACTIONS 

  changeTableTransaction(date, store: Store, tableNumChange, tableNumOriginal, famId, incremental) {
    // running the transaction
    return firebase.firestore().runTransaction(t => {
      const documentReference = this.afs.doc<Store>('stores/' + store.id);
      return t.get(documentReference.ref)
        .then(doc => {
          let store = doc.data();
          let tableChange = store.tables.find(t => {
            return t.numberId == tableNumChange;
          });
          let tableOriginal = store.tables.find(t => {
            return t.numberId == tableNumOriginal;
          });
          tableChange.isBusy = true;
          tableChange.hasMovement = true;
          tableChange.hasWaiter = tableOriginal.hasWaiter;
          tableChange.openedManually = tableOriginal.openedManually == true;
          if (tableOriginal.mailWaiter) {
            tableChange.mailWaiter = tableOriginal.mailWaiter
          }
          tableOriginal.isBusy = false;
          tableOriginal.hasMovement = false;
          tableOriginal.hasWaiter = false;
          tableOriginal.openedManually = false;
          return t.update(documentReference.ref, {
            updatedAt: incremental,
            tables: store.tables,
          });
        }).then(t => {
          const famReference = this.afs.doc<TableOpeningFamily>('tableOpeningFamily/' + famId);
          t.update(famReference.ref, {
            tableNumberId: tableNumChange,
          });
        });
    });
  }

  closeTableOpeningTransaction(tableOpeningFamily: TableOpeningFamily) {
    // running the transaction
    return firebase.firestore().runTransaction(t => {
      const tFReference = this.afs.doc<TableOpeningFamily>('tableOpeningFamily/' + tableOpeningFamily.id)
      return t.get(tFReference.ref)
        .then(doc => {
          let tableFamily: any = doc.data();
          let closedAt = this.generalProvider.getCalculatedTime().format('YYYY-MM-DD HH:mm');
          for (let to of tableOpeningFamily.tableOpenings) {
            to.closed = true;
            to.closedAt = closedAt;
          }
          return this.orderProvider.getFamilyOrders(tableFamily).then(res => {
            this.calculateTotalToPayFamily(tableFamily);
            return t.update(tFReference.ref, {
              closedAt: closedAt,
              closed: true,
              tableOpenings: tableOpeningFamily.tableOpenings,
              totalToPay: tableOpeningFamily.totalToPay,
              totalToPayWithPropina: tableOpeningFamily.totalToPayWithPropina,
              totalPaidByClient: tableFamily.totalPaidByClient ? tableFamily.totalPaidByClient : tableOpeningFamily.totalToPayWithPropina,
              totalToPayWithSurcharge: tableOpeningFamily.totalToPayWithSurcharge,
              propina: tableFamily.totalToPayWithPropina - tableFamily.totalToPay,
            });
          })
        });
    });
  }

  rollBackcloseTableOpeningTransaction(tableOpeningFamily: TableOpeningFamily) {
    // running the transaction
    return firebase.firestore().runTransaction(t => {
      const tFReference = this.afs.doc<TableOpeningFamily>('tableOpeningFamily/' + tableOpeningFamily.id)
      return t.get(tFReference.ref)
        .then(doc => {
          let tableFamily = doc.data();
          let closedAt = this.generalProvider.getCalculatedTime().format('YYYY-MM-DD HH:mm');
          for (let to of tableOpeningFamily.tableOpenings) {
            to.closed = false;
            to.closedAt = '';
          }
          return t.update(tFReference.ref, {
            closedAt: closedAt,
            closed: true,
            tableOpenings: tableFamily.tableOpenings
          });
        });
    });
  }

  transactionCloseTableOpeningCash(family: TableOpeningFamily, tOpening: TableOpening, paymentId, closed, isPOs) {
    // running the transaction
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
          return this.orderProvider.getFamilyOrders(family).then(res => {
            this.calculateTotalToPayFamily(family);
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
            t.update(documentReference.ref, data);
            return family;
          });
        });
    })
  }

  transactionRejectCash(tableOpening, tableOpeningFamily, confirmationCash) {
    return firebase.firestore().runTransaction(t => {
      const documentReference = this.afs.doc<TableOpeningFamily>('tableOpeningFamily/' + tableOpeningFamily.id);
      return t.get(documentReference.ref)
        .then(doc => {
          let family = doc.data();
          let toToModify;
          let addPaidByOther;
          family.tableOpenings.forEach(to => {
            if (to.id == tableOpening.id) {
              to.confirmationCash = false;
              to.cashPaymentConfirmed = false;
              toToModify = to;
            } else if (to.payingForAll) {
              addPaidByOther = true;
            }
          });
          if (addPaidByOther) toToModify.paidByOther = true;
          return t.update(documentReference.ref, {
            tableOpenings: family.tableOpenings,
          })
        }).then(t => {
          let confirmReference = this.afs.collection('cashConfirmations/' + tableOpeningFamily.storeId + '/cashConfirmations/').doc(confirmationCash.id);
          return t.delete(confirmReference.ref);
        })
    });
  }

  evaluateIfClose(family, userId, paidForAll) {
    let closed = true;
    for (let to of family.tableOpenings) {
      closed = closed && (to.userId == userId || to.closed || (paidForAll && to.paidByOther) || !to.orders || to.orders.length == 0);
    }
    return closed;
  }

  transactionFreeTable(family, busy, hasWaiter) {
    return firebase.firestore().runTransaction(t => {
      const storeReference = this.afs.doc<Store>('stores/' + family.storeId);
      return t.get(storeReference.ref).then(doc => {
        let storeT = doc.data();
        let table = storeT.tables.find(t => {
          return t.numberId == family.tableNumberId;
        })
        table.isBusy = busy;
        table.hasMovement = busy;
        this.rollBackHasWaiter = table.hasWaiter;
        table.hasWaiter = hasWaiter;
        table.openedManually = false;
        return t.update(storeReference.ref, {
          tables: storeT.tables,
        });
      });
    });
  }


  transactionFreeTableByNumber(numberId, busy, hasMovement) {
    return firebase.firestore().runTransaction(t => {
      const storeReference = this.afs.doc<Store>('stores/' + this.storeId);
      return t.get(storeReference.ref).then(doc => {
        let storeT = doc.data();
        let table = storeT.tables.find(t => {
          return t.numberId == numberId;
        })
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
      this.batchSendPendingToServed(batch, to.orders)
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
    let cashRef = this.afs.doc<CashConfirmation>('cashConfirmations/' + this.storeId + '/cashConfirmations/' + cashId);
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
        orderRef = this.afs.doc<Order>('orders/' + order.id)
        batch.update(orderRef.ref, order);
      }
    }
    return batch;
  }

  setTableOpeningCashConfirmed(tableOpening: TableOpening, batch) {
    let docRef = this.afs.collection('tableOpenings').doc(tableOpening.id);
    batch.update(docRef.ref, {
      cashPaymentConfirmed: true,
      confirmationCash: false
    });
  }

  flagTableAsPending(tf: TableOpeningFamily) {
    // running the transaction
    return firebase.firestore().runTransaction(t => {
      const tFReference = this.afs.doc<TableOpeningFamily>('tableOpeningFamily/' + tf.id)
      return t.get(tFReference.ref)
        .then(doc => {
          let tableFamily: any = doc.data();
          let closedAt = this.generalProvider.getCalculatedTime().format('YYYY-MM-DD HH:mm');
          for (let to of tableFamily.tableOpenings) {
            to.closed = true;
            to.closedAt = closedAt;
          }
          tableFamily = tf;
          return this.orderProvider.getFamilyOrders(tableFamily).then(res => {
            this.evaluateCulteryInFamily(tableFamily, null);
            this.calculateTotalToPayFamily(tableFamily);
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
    return firebase.firestore().doc('pendingTables/' + this.storeId).collection('pending').add({
      family: tf,
      pending: true
    })
  }

  resolvePending(pendingMovId) {
    return firebase.firestore().doc('pendingTables/' + this.storeId).collection('pending').doc(pendingMovId).update({
      pending: false
    });
  }

  //MANUAL TABLE OPENING

  registerTableOpeningAndFamily(tableOpening, TableOpeningFamily, bookId?) {
    if (bookId) {
      // this.orderProvider.getBookingOrders(bookId).then(res => {
      //   this.registerNewFamily(tableOpening, bookId,openingObservations,this.checkIfActiveBookingOrders(res));
      // });
    } else {
      return this.transactionRegisterTableOpeningFamily(tableOpening, TableOpeningFamily, bookId ? bookId : null)
    }
  }


  transactionRegisterTableOpeningFamily(tableOpening: TableOpening, tableOpeningFamily: TableOpeningFamily, bookId?: string, ) {
    tableOpening.totalToPay = 0;
    return firebase.firestore().runTransaction(t => {
      const documentReference = this.afs.doc<Store>('stores/' + tableOpening.storeId);
      let docRef = this.afs.collection('tableOpeningFamily').ref.doc();
      return t.get(documentReference.ref)
        .then(doc => {
          let store = doc.data();
          let table = store.tables.find(t => {
            return t.numberId == tableOpening.tableNumber;
          });
          if (table.isBusy) {
            throw ERROR_TRANSACTION_TABLE_BUSY
          }
          table.isBusy = true;
          table.hasMovement = true;
          table.hasWaiter = false;
          table.openedManually = true;
          return t.update(documentReference.ref, {
            tables: store.tables,
          })
        }).then(t => {
          tableOpening.tableFamilyId = docRef.id;
          let tableOpenings = [];
          tableOpenings.push(tableOpening);
          let data = JSON.parse(JSON.stringify(tableOpenings));
          tableOpeningFamily.storeId = tableOpening.storeId;
          if (bookId) {
            tableOpeningFamily.bookingId = bookId;
          }
          tableOpeningFamily.hasActiveBookOrders = false
          tableOpeningFamily.activityLog = new Array<ActivityLog>();
          let mom = this.generalProvider.getCalculatedTime();
          tableOpeningFamily.activityLog.push({
            date: Date.now(),
            message: mom.format('HH:mm') + ' ¡ha abierto la mesa manualmente!',
            type: "newUser"
          });
          tableOpeningFamily.closed = false;
          tableOpeningFamily.openedAt = tableOpening.openedAt;
          tableOpeningFamily.openedAtNumber = moment(tableOpening.openedAt, 'YYYY-MM-DD HH:mm').unix();
          tableOpeningFamily.hostUserId = null;
          tableOpeningFamily.tableNumberId = tableOpening.tableNumber;
          tableOpeningFamily.tableNumberToShow = tableOpening.tableNumberToShow;
          tableOpeningFamily.totalToPay = 0;
          tableOpeningFamily.tableOpenings = data;
          tableOpeningFamily.id = docRef.id;
          tableOpeningFamily.waiterNeeded = false;
          tableOpeningFamily.openedManually = true;
          let data2 = JSON.parse(JSON.stringify(tableOpeningFamily));
          return t.set(docRef, data2);
        }).then(t => {
          if (bookId) {
            let bookDocRef = this.afs.collection('bookings').doc(bookId);
            return t.update(bookDocRef.ref, {
              bookingState: Enums.bookingStatus.asistida,
              stayConfirmed: true,
              tableFamilyId: docRef.id,
            });
          } else {
            return t;
          }
        })
    });
  }

}
