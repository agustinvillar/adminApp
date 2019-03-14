import { Injectable } from '@angular/core';
import { AngularFirestore, AngularFirestoreCollection } from "angularfire2/firestore";
import { TableOpening } from "../../models/tableOpening";
import { Table } from "../../models/table";
import { Store } from '../../models/store';
import { StoreProvider } from "../store/store";
import { Observable } from "rxjs/Observable";
import moment from 'moment';

@Injectable()
export class TableMovementsProvider {
  private storeId: string;
  private tableOpened: TableOpening;
  private tableOpeningCollection: AngularFirestoreCollection<TableOpening>;
  tablesOpening: Observable<TableOpening>;
  selectedTableOpening : TableOpening;


  constructor(public afs: AngularFirestore,public storeProvider: StoreProvider) {

  }

  // find orders by userId, sort by created time
  init(storeId) {


    this.storeId = storeId;
    this.tableOpeningCollection = this.afs.collection<TableOpening>('tableOpenings',
      ref => ref.where('storeId', '==', storeId).orderBy('createdAt', 'desc'));
  }


  //create new booking
  // registerTableOpening(store: Store, bookingId: string, tableNumber : number, guestQuantity: number, observations: string) {
  //   let now = moment();
  //   let createdAt = moment(now.format(), moment.ISO_8601).format("DD-MM-YYYY HH:mm");
  //   this.afs.collection<TableOpening>('tableOpenings').add({
  //     userId: this.userId,
  //     storeId: store.id,
  //     bookingId: bookingId,
  //     tableNumber: tableNumber,
  //     guestQuantity: guestQuantity,
  //     bookingObservations: observations,
  //     openedAt: createdAt
  //   });
  // }
  getIfTableOpeningFromOrder(tableOpeningId){
      return this.afs.doc<TableOpening>('tableOpenings/' + tableOpeningId).valueChanges();
    }

  all() {
    return this.tableOpeningCollection.snapshotChanges().map(actions => {
      return actions.map(a =>  {
        const data = a.payload.doc.data() as TableOpening;
        const id = a.payload.doc.id;
        return {id, ...data};
      });
    });
  }

}
