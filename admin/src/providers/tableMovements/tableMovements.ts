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



@Injectable()
export class TableMovementsProvider {
  public storeId: string;
  private tableOpeningFamilyCollection: AngularFirestoreCollection<TableOpeningFamily>;
  private tableOpeningFamilyArray: Array<TableOpeningFamily>;
  public tableSubject: BehaviorSubject<Array<TableOpeningFamily>> = new BehaviorSubject<Array<TableOpeningFamily>>([]);
  private index: number;
  private firstLoad: boolean = true;


  constructor(public afs: AngularFirestore, public orderProvider: OrderProvider,
    public storeProvider: StoreProvider, public generalProvider: GeneralProvider, public soundsProvider: SoundsProvider,
    public commonCodeProvider: CommonCodeProvider) {

  }
  // find orders by userId, sort by created time
  init(storeId) {
    this.storeId = storeId;
    let now = moment();
    this.afs.collection<TableOpeningFamily>('tableOpeningFamily',
      ref => ref.where('storeId', '==', this.storeId)
        .where('closed', '==', false)).valueChanges().subscribe(res => {
          this.tableOpeningFamilyArray = res;
          this.tableSubject.next(this.tableOpeningFamilyArray);
          if (!this.firstLoad) {
            this.soundsProvider.playTableSound();
          }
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


  //TRANSACTIONS 

  changeTableTransaction(date, store: Store, tableNumChange, tableNumOriginal, famId, incremental) {
    const documentReference = this.afs.doc<Store>('stores/' + store.id);
    // running the transaction
    return firebase.firestore().runTransaction(t => {
      return t.get(documentReference.ref)
        .then(doc => {
          let store = doc.data();
          store.tables[tableNumChange - 1].isBusy = true;
          store.tables[tableNumChange - 1].hasMovement = true;
          store.tables[tableNumChange - 1].hasWaiter = store.tables[tableNumOriginal - 1].hasWaiter;
          if (store.tables[tableNumOriginal - 1].mailWaiter) {
            store.tables[tableNumChange - 1].mailWaiter = store.tables[tableNumOriginal - 1].mailWaiter
          }
          store.tables[tableNumOriginal - 1].isBusy = false;
          store.tables[tableNumOriginal - 1].hasMovement = false;
          store.tables[tableNumOriginal - 1].hasWaiter = false;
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

  tableBusyTransactionTrasaction(store, numberId, busy) {
    const documentReference = this.afs.doc<Store>('stores/' + store.id);
    // running the transaction
    return firebase.firestore().runTransaction(t => {
      return t.get(documentReference.ref)
        .then(doc => {
          let store = doc.data();
          store.tables[numberId - 1].isBusy = busy;
          store.tables[numberId - 1].hasMovement = false;
          store.tables[numberId - 1].hasWaiter = false;
          t.update(documentReference.ref, {
            updatedAt: Date.now(),
            tables: store.tables,
          });
        });
    });
  }

  closeTableOpeningTransaction(store: Store, tableOpeningFamily: TableOpeningFamily) {
    const documentReference = this.afs.doc<Store>('stores/' + this.storeId);
    const tFReference = this.afs.doc<TableOpeningFamily>('tableOpeningFamily/' + tableOpeningFamily.id)
    // running the transaction
    return firebase.firestore().runTransaction(t => {
      return t.get(documentReference.ref)
        .then(doc => {
          let store = doc.data();
          store.tables[tableOpeningFamily.tableNumberId - 1].isBusy = false;
          store.tables[tableOpeningFamily.tableNumberId - 1].hasMovement = false;
          store.tables[tableOpeningFamily.tableNumberId - 1].hasWaiter = false;
          t.get(tFReference.ref)
            .then(doc => {
              let tableFamily = doc.data();
              let closedAt = moment().format('YYYY-MM-DD HH:mm');
              for (let to of tableFamily.tableopenings) {
                to.closed = true;
                to.closedAt = closedAt;
              }
              return t.update(tFReference.ref, {
                closedAt: closedAt,
                closed: true,
                tableOpenings: tableFamily.tableOpenings
              });
            }).then(t => {
              return t.update(documentReference.ref, {
                tables: store.tables,
              });
            });
        });
    });
  }

  batchCloseTableOpeningTransaction(tOpeningFamily) {
    let batch = this.afs.firestore.batch();
    let orderRef;
    let ordersToCancel;
    let flag = false;
    for(let to of tOpeningFamily.tableOpenings){
      ordersToCancel = this.cancelPendingOrders(to);
      if (ordersToCancel && ordersToCancel.length > 0) {
        for (let i = 0; i < ordersToCancel.length; i++) {
          orderRef = this.afs.doc<Order>('orders/' + ordersToCancel[i].id)
          flag = true;
          batch.update(orderRef.ref, {
            status: Enums.orderStatus.Cancelado,
            cancelSource: Enums.cancelSource.pending
          });
        }
      }
    }
    if(flag){
      return batch;
    }
    return null;
  }

  cancelPendingOrders(to: TableOpening) {
    to.totalToPay = 0;
    let ordersToCancel = [];
    for (let order of to.orders) {
      if (order.status == Enums.orderStatus.Servido || order.status == Enums.orderStatus.Preparando) {
        to.totalToPay += order.total;
        if (order.status == Enums.orderStatus.Preparando) {
          ordersToCancel.push(order);
        }
      }
    }
    return ordersToCancel;
  }

  transactionCloseTableOpeningCash(family: TableOpeningFamily, tOpening: TableOpening) {
    const documentReference = this.afs.doc<TableOpeningFamily>('tableOpeningFamily/' + family.id);
    // running the transaction
    const storeReference = this.afs.doc<Store>('stores/' + family.storeId);

    return this.generalProvider.getServerIncremental().then(incre => {
      return this.generalProvider.getServerTime().then(time => {
        return firebase.firestore().runTransaction(t => {
          return t.get(documentReference.ref)
            .then(doc => {
              let closed = true;
              let mom = moment(time, 'YYYY-MM-DD HH:mm');
              let closedAt = mom.format("DD-MM-YYYY HH:mm");
              let name;
              let family = doc.data();
              tOpening.closed = true;
              tOpening.closedAt = closedAt;
              tOpening.confirmationCash = false;
              tOpening.cashPaymentConfirmed = true;
              let changeHost = family.hostUserId == tOpening.userId;
              name = tOpening.userName ? this.commonCodeProvider.capitalize(tOpening.userName) : ' un usuario';
              family.activityLog.push({
                date: Date.now(),
                message: mom.format('HH:mm') + ' ' + name + ' ha cerrado su mesa.',
                type: "paidLeft"
              });
              for (let to of family.tableOpenings) {
                if (to.userId != tOpening.userId && !to.closed && changeHost) {
                  family.hostUserId = to.userId;
                }
                closed = closed && to.closed;
              }
              if (closed) {
                family.closedAt = closedAt;
                family.closed = closed;
              }
              family.tableOpenings = family.tableOpenings.filter(to => {
                return to.userId != tOpening.userId;
              });
              family.tableOpenings.push(tOpening);
              family.updatedAt = incre;
              let data = JSON.parse(JSON.stringify(family));

              return t.get(storeReference.ref).then(doc => {
                let storeT = doc.data();
                storeT.tables[family.tableNumberId - 1].isBusy = false;
                storeT.tables[family.tableNumberId - 1].hasMovement = false;
                storeT.tables[family.tableNumberId - 1].hasWaiter = false;
                return t.update(storeReference.ref, {
                  tables: storeT.tables,
                });
              })
                .then(t => {
                  return t.update(documentReference.ref, data);
                });
            });
        })
      });
    });
  }

  batchOfCloseTableOpeningCash(tOpening, cashId: string) {
    let batch = this.afs.firestore.batch();
    let orderRef;
    let ordersToCancel = this.cancelPendingOrders(tOpening);
    if (ordersToCancel && ordersToCancel.length > 0) {
      for (let i = 0; i < ordersToCancel.length; i++) {
        orderRef = this.afs.doc<Order>('orders/' + ordersToCancel[i].id)
        batch.update(orderRef.ref, {
          status: Enums.orderStatus.Cancelado,
          cancelSource: Enums.cancelSource.pending
        });
      }
    }
    let cashRef = this.afs.doc<CashConfirmation>('cashConfirmations/' + cashId);
    batch.delete(cashRef.ref);
    return batch.commit();
  }

  // DO THIS NEXT TWO TOGETHER
  setTableOpeningCashConfirmed(tableOpening: TableOpening, batch) {
    let docRef = this.afs.collection('tableOpenings').doc(tableOpening.id);
    batch.update(docRef.ref, {
      cashPaymentConfirmed: true,
      confirmationCash: false
    });
  }

  addPendingTable(tf: TableOpeningFamily) {
    const documentReference = this.afs.doc<Store>('stores/' + this.storeId);
    const tFReference = this.afs.doc<TableOpeningFamily>('tableOpeningFamily/' + tf.id)
    // running the transaction
    return firebase.firestore().runTransaction(t => {
      return t.get(documentReference.ref)
        .then(doc => {
          let store = doc.data();
          if (!store.pendingFamilies) {
            store.pendingFamilies = [];
          }
          store.tables[tf.tableNumberId - 1].isBusy = false;
          store.tables[tf.tableNumberId - 1].hasMovement = false;
          store.tables[tf.tableNumberId - 1].hasWaiter = false;
          store.pendingFamilies.push(tf);
          t.get(tFReference.ref)
            .then(doc => {
              let tableFamily = doc.data();
              let closedAt = moment().format('YYYY-MM-DD HH:mm');
              for (let to of tableFamily.tableopenings) {
                to.closed = true;
                to.closedAt = closedAt;
              }
              return t.update(tFReference.ref, {
                pending: true,
                closedAt: closedAt,
                closed: true,
                tableOpenings: tableFamily.tableOpenings
              });
            }).then(t => {
              return t.update(documentReference.ref, {
                pendingFamilies: store.pendingFamilies,
                tables: store.tables,
              });
            });
        });
    });
  }

  resolvePending(pendingMov) {
    const documentReference = this.afs.doc<Store>('stores/' + pendingMov.storeId);
    // running the transaction
    firebase.firestore().runTransaction(t => {
      // returning the transaction function
      return t.get(documentReference.ref)
        .then(doc => {
          const store = doc.data();
          let pendingFam = store.pendingFamilies.filter((fam) => {
            return fam.id != pendingMov.id;
          });
          t.update(documentReference.ref, {
            pendingFamilies: pendingFam
          });
        });
    });
  }

}
