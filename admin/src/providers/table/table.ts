import { Injectable } from '@angular/core';
import { AngularFirestore, AngularFirestoreCollection } from "angularfire2/firestore";
import firebase from 'firebase';
import { Observable } from "rxjs/Observable";

import { Table } from "../../models/table";
import { Store } from "../../models/store";
import { TableOpeningFamily } from '../../models/tableOpeningFamily';
import { Order } from '../../models/order';
import { StoreProvider } from "../store/store";

@Injectable()
export class TableProvider {
  private tableCollection: AngularFirestoreCollection<Table>;
  public storeId: string;
  public store: Store;
  tables: Observable<Table>;

  constructor(public afs: AngularFirestore,public storeProvider: StoreProvider) {
    this.store = storeProvider.getCurrent();
  }

  init(storeId) {
    this.storeId = storeId;
  }

  // get all tables
  all() {
    return this.tableCollection.snapshotChanges().map(actions => {
      return actions.map(a => {
        const data = a.payload.doc.data() as Table;
        const id = a.payload.doc.id;
        return {id, ...data};
      });
    });
  }

  // add  table
  add(table: Table) {
    return this.tableCollection.add(table);
  }

  update(id, table: Table) {
    return this.afs.doc('tables/' + id).update(table);
  }

  remove(id) {
    return this.afs.doc('tables/' + id).delete();
  }

  async updateOrdersTransaction(order: Order, allOrders: Order[]) {
    const [ tableFamilyId, tableOpeningId ] = [ order.tableOpeningFamilyId, order.tableOpeningId ];
    const docRefFam = this.afs.doc<TableOpeningFamily>('tableOpeningFamily/' + tableFamilyId);
    
    return firebase.firestore().runTransaction(async t => {
      const docFam = await t.get(docRefFam.ref);
      let tableOpeningFamily = docFam.data();
      
      for (const table of tableOpeningFamily.tableOpenings) {
        if (table.id === tableOpeningId) {
          table.orders = [];
          for (const order of allOrders) {
            if (order.tableOpeningId === table.id) table.orders.push(order);
          }
        }
      }        

      const docRef = this.afs.collection('tableOpeningFamily').doc(tableOpeningFamily.id);
      const data = JSON.parse(JSON.stringify(tableOpeningFamily));
      return t.update(docRef.ref, data);
    });
  }

}
