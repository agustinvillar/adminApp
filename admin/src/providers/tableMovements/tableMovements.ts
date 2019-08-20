import { Injectable } from '@angular/core';
import { AngularFirestore, AngularFirestoreCollection } from "angularfire2/firestore";
import { TableOpening } from "../../models/tableOpening";
import { OrderProvider } from "../../providers/order/order";
import { Observable } from "rxjs/Observable";
import { Events } from 'ionic-angular';
import { TableOpeningFamily } from '../../models/tableOpeningFamily';
import { Subscription } from 'rxjs/Subscription';

@Injectable()
export class TableMovementsProvider {
  public storeId: string;
  public tableOpened: TableOpening;
  private tableOpeningCollection: Array<TableOpening>;
  private tableOpeningFamilyCollection: AngularFirestoreCollection<TableOpeningFamily>;
  private tableOpeningFamilyArray: Array<TableOpeningFamily>;
  private tableMomvementFamilySubscription: Subscription;
  tablesOpening: Observable<TableOpening>;
  selectedTableOpening: TableOpening;


  constructor(public afs: AngularFirestore, public orderProvider: OrderProvider, public events: Events) {
    this.tableOpeningCollection = [];
  }

  // find orders by userId, sort by created time
  init(storeId) {
    this.storeId = storeId;

    let date = new Date();
    let start = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate(), 0, 0, 0, 0);
    let end = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate(), 23, 59, 59, 999);

    this.tableOpeningFamilyCollection = this.afs.collection<TableOpeningFamily>('tableOpeningFamily',
      ref => ref.where('storeId', '==', storeId)
        .where('createdAt', '>=', Number(start))
        .where('createdAt', '<=', Number(end))
        .orderBy('createdAt', 'desc'));
        
    this.all().subscribe(movements => {
      this.tableOpeningFamilyArray = movements;
      this.events.publish('LoadedAllTableMovements', this.tableOpeningFamilyArray);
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

  getTableMovementsByDates(from: number, to: number): Promise<TableOpeningFamily[]> {
    return new Promise(resolve => {
      this.afs.collection<TableOpeningFamily>('tableOpeningFamily',
        ref => ref.where('storeId', '==', this.storeId)
          .where('createdAt', '>=', Number(from))
          .where('createdAt', '<=', Number(to))
          .orderBy('createdAt', 'desc')).valueChanges().subscribe(tables => {
            resolve(tables);
          });
    });
  }

  getTableMovementsFromFamily(tableOpeningFamily: TableOpeningFamily) {
    tableOpeningFamily.tableOpeningsDetails = [];
    for (var i = 0; i < tableOpeningFamily.tableOpenings.length; i++) {
      this.getIfTableOpeningFromOrder(tableOpeningFamily.tableOpenings[i].tableOpeningId).take(1).subscribe(res => {
        let subs = this.tableMomvementFamilySubscription = this.orderProvider.getOrdersForTable(res).subscribe(orders => {
          res.orders = orders;
        });
        tableOpeningFamily.tableOpeningsDetails.push(res);
        subs.unsubscribe();
      });
      if (i + 1 == tableOpeningFamily.tableOpenings.length) {
        this.events.publish("GotAllTableMovementsFromFamily", tableOpeningFamily);
      }
    }
  }

  unsubscribeFromTableMovementFamily() {
    this.tableMomvementFamilySubscription.unsubscribe();
  }

  getTableMovements() {
    return this.tableOpeningCollection;
  }

  getIfTableOpeningFromOrder(tableOpeningId) {
    return this.afs.doc<TableOpening>('tableOpenings/' + tableOpeningId).valueChanges();
  }

  sendWaiter(tableOpeningFamily) {
    return this.afs.doc<TableOpeningFamily>('tableOpeningFamily/' + tableOpeningFamily.id).update({
      waiterNeeded: false,
    });
  }

  addWaiter(tableOpeningFamily){
    return this.afs.doc<TableOpeningFamily>('tableOpeningFamily/' + tableOpeningFamily.id).update({
      waiter:tableOpeningFamily.waiter,
    });
  }

  changeTable(tableOpeningFamily){
    return this.afs.doc<TableOpeningFamily>('tableOpeningFamily/' + tableOpeningFamily.id).update({
      tableNumberId: tableOpeningFamily.tableNumberId,
    });
  }

  updateToTable(tableOpeningId, number) {
    return this.afs.doc<TableOpening>('tableOpenings/' + tableOpeningId).update({
      tableNumber: number,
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

}
