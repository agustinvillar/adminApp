import { Injectable } from '@angular/core';
import { AngularFirestore, AngularFirestoreCollection } from "angularfire2/firestore";
import { TableOpening } from "../../models/tableOpening";
import { OrderProvider } from "../../providers/order/order";
import { Events } from 'ionic-angular';
import { TableOpeningFamily } from '../../models/tableOpeningFamily';
import { Subscription } from 'rxjs/Subscription';
import moment from 'moment';
import { Store } from '../../models/store';
import { User } from '../../models/user';
import { CommonCodeProvider } from '../common-code/common-code';
import { StoreProvider } from '../store/store';
import firebase from 'firebase';
import { interval } from 'rxjs/observable/interval'
import { SoundsProvider } from '../sounds/sounds';
import { GeneralProvider } from '../API/general/general';
import { BehaviorSubject } from 'rxjs';


@Injectable()
export class TableMovementsProvider {
  public storeId: string;
  public tableOpened: TableOpening;
  private tableOpeningCollection: Array<TableOpening>;
  private tableOpeningFamilyCollection: AngularFirestoreCollection<TableOpeningFamily>;
  private tableOpeningFamilyArray: Array<TableOpeningFamily>;
  public tableSubject: BehaviorSubject<Array<TableOpeningFamily>> = new BehaviorSubject<Array<TableOpeningFamily>>([]);
  private index: number;
  private firsLoad: boolean = true;


  constructor(public afs: AngularFirestore, public orderProvider: OrderProvider, public events: Events,
    public commonCodeProvider: CommonCodeProvider, public storeProvider: StoreProvider,
    public soundsProvider: SoundsProvider, public generalProvider: GeneralProvider) {
    this.tableOpeningCollection = [];

  }
  // find orders by userId, sort by created time
  init(storeId) {
    this.storeId = storeId;
    let now = moment();
    this.afs.collection<TableOpeningFamily>('tableOpeningFamily',
      ref => ref.where('storeId', '==', this.storeId)
        .where('closed', '==', false)
        .orderBy('updatedAt', 'desc')).valueChanges().subscribe(res => {
          this.tableOpeningFamilyArray = res;
          this.tableSubject.next(this.tableOpeningFamilyArray);
        });
  }

  getFamilyInitiated() {
    return this.tableOpeningFamilyArray;
  }

  changeTableNumberInFamily(tableOpeningFamily: TableOpeningFamily) {
    for (var i = 0; i < tableOpeningFamily.tableOpenings.length; i++) {
      this.updateToTable(tableOpeningFamily.tableOpenings[i].tableOpeningId, tableOpeningFamily.tableNumberId);
    }
  }
  getLastUpdated(storeId) {
    return this.afs.collection<TableOpeningFamily>('tableOpeningFamily',
      ref => ref.where('storeId', '==', storeId).orderBy("updatedAt", "desc").limit(1)).snapshotChanges().map(actions => {
        return actions.map(a => {
          const data = a.payload.doc.data() as TableOpeningFamily;
          const id = a.payload.doc.id;
          return { id, ...data };
        });
      });
  }

  getTableMovementsByDates(dateFrom: Number, dateTo: Number): Promise<TableOpeningFamily[]> {
    this.storeId = this.storeProvider.getCurrent().id;
    return new Promise((resolve) => {
      let movements = [];
      firebase.firestore().collection('tableOpeningFamily')
        .where('storeId', '==', this.storeId)
        .orderBy('updatedAt', 'desc')
        .get().then(snapshot => {
          snapshot.forEach(doc => {
            let mov = doc.data();
            movements.push(mov);
          });
          resolve(movements);
        });
    });
  }
  getTableMovementsFromFamily(tableOpeningFamily: TableOpeningFamily) {
    let tempArray = [];
    this.index = 0;
    return new Promise<any>((resolve, reject) => {
      for (var i = 0; i < tableOpeningFamily.tableOpenings.length; i++) {
        let myId = tableOpeningFamily.tableOpenings[i].tableOpeningId;
        this.getIfTableOpeningFromOrder(tableOpeningFamily.tableOpenings[i].tableOpeningId).then(res => {
          let aux: any = res;
          let tableOp = aux.id;
          let to = aux;
          this.index = 0;
          to.orders = [];
          this.orderProvider.getOrdersForTable(tableOp, to).then(nTo => {
            tempArray.push(nTo);
            this.index++;
            if (this.index == tableOpeningFamily.tableOpenings.length) {
              tableOpeningFamily.tableOpeningsDetails = tempArray;
              resolve(tableOpeningFamily);
            }
          });
        });
      }
    });
  }



  getTableMovements() {
    return this.tableOpeningCollection;
  }

  getIfTableOpeningFromOrder(tableOpeningId) {
    let mov;
    const db = firebase.firestore();
    const collection = db.collection('tableOpenings').doc(tableOpeningId);
    return new Promise((resolve, reject) => {
      collection.get().then(doc => {
        mov = doc.data();
        mov.id = doc.id;
        resolve(mov);
        reject();
      });
    });
  }

  sendWaiter(tableOpeningFamily) {
    return this.afs.doc<TableOpeningFamily>('tableOpeningFamily/' + tableOpeningFamily.id).update({
      waiterNeeded: false,
    });
  }

  addWaiter(tableOpeningFamily) {
    return this.afs.doc<TableOpeningFamily>('tableOpeningFamily/' + tableOpeningFamily.id).update({
      waiter: tableOpeningFamily.waiter,
    });
  }

  changeTable(tableOpeningFamily) {
    return this.generalProvider.getServerIncremental().then(time => {
      return this.afs.doc<TableOpeningFamily>('tableOpeningFamily/' + tableOpeningFamily.id).update({
        updatedAt: time,
        tableNumberId: tableOpeningFamily.tableNumberId,
      });
    });
  }

  updateToTable(tableOpeningId, number) {
    return this.afs.doc<TableOpening>('tableOpenings/' + tableOpeningId).update({
      tableNumber: number,
    });
  }

  updatePending(tableOpeningFam) {
    return this.afs.doc<TableOpeningFamily>('tableOpeningFamily/' + tableOpeningFam.id).update({
      pending: true,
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

  async closeTableOpening(tableOpening: TableOpening, store: Store, tableOpeningFamily: TableOpeningFamily, incremental) {
    let now = moment(moment(), 'YYYY-MM-DD HH:mm');
    let closedAt = moment(now.format(), moment.ISO_8601).format("DD-MM-YYYY HH:mm");
    tableOpening.closed = true;
    tableOpening.closedAt = closedAt;
    let data = JSON.parse(JSON.stringify(tableOpening));
    return this.afs.doc('tableOpenings/' + tableOpening.id).update(data).then((res) => {
      let closedAt = moment(now.format(), moment.ISO_8601).format("DD-MM-YYYY HH:mm");
      tableOpeningFamily.closedAt = closedAt;
      tableOpeningFamily.closed = true;
      tableOpeningFamily.updatedAt = incremental;
      let data = JSON.parse(JSON.stringify(tableOpeningFamily));
      return this.afs.doc('tableOpeningFamily/' + tableOpeningFamily.id).update(data);
    })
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
        batch.update(userDocRef.ref, { 'openedAtNumber': moment(userDocRef.data().openedAt, 'DD-MM-YYYY HH:mm').unix() });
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

}
