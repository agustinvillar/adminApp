import { Injectable } from '@angular/core';
import { Table } from "../../models/table";
import { Store } from "../../models/store";
import { AngularFirestore, AngularFirestoreCollection } from "angularfire2/firestore";
import { Observable } from "rxjs/Observable";
import { StoreProvider } from "../store/store";
import { OrderProvider } from '../order/order';
import swal from 'sweetalert2';

/*
  Generated class for the CategoryProvider provider.

  See https://angular.io/guide/dependency-injection for more info on providers
  and Angular DI.
*/
@Injectable()
export class TableProvider {
  private storeId: string;
  private store: Store;
  private tableCollection: AngularFirestoreCollection<Table>;
  tables: Observable<Table>;

  constructor(public afs: AngularFirestore,public storeProvider: StoreProvider, private orderProvider: OrderProvider) {
    this.store = storeProvider.getCurrent();
    // storeProvider.getCurrent().subscribe(snapshot => {
    //   this.store = snapshot;
    //   this.tableCollection = this.store.tables;
    //   });


    // storeProvider.all().subscribe(snapshot => {
    // this.stores = snapshot;
    //
    // // convert children categories to array
    // this.stores.forEach((value, key) => {
    //   // TODO limit by 6 cats
    //   categoryProvider.all(value.id).subscribe(cats => this.stores[key].cats = cats);
    // });
    console.log("primero constructor de mesas");
    // this.tableCollection = this.store.tables;
  }

  init(storeId) {
    this.storeId = storeId;
    // this.tableCollection = this.afs.collection<Table>('tables', ref => ref.where('storeId', '==', storeId).orderBy('numberId', 'asc'));
    //this.tableCollection = this.store.tables;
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

  getNewTableNumber(){
    // let count = this.tableCollection.length;
    //  console.log("mesas", this.all());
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

  // checkStoreAvailability(storeId){
  //   let hasAvailability = false;
  //   this.tableCollection = this.store.tables;
  //   for (let i = 0; i < this.tableCollection.length; i++)
  //   {
  //     if (!this.tableCollection[i].isBusy){
  //       hasAvailability = true;
  //     }
  //   }
  //   this.storeProvider.setStoreAvailability(this.store,hasAvailability);
  //   // this.tables = this.all();
  //   // this.tables.subscribe(snapshot => {
  //   //   for (let i = 0; i < snapshot.length; i++)
  //   //   {
  //   //     if (!snapshot[i].isBusy){
  //   //       hasAvailability = true;
  //   //     }
  //   //   }
  //   //   let store = this.storeProvider.getCurrent();
  //   //   this.storeProvider.setStoreAvailability(store,hasAvailability );
  //   // });
  // }

}
