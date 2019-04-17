import { Injectable } from '@angular/core';
import { AngularFirestore, AngularFirestoreCollection } from "angularfire2/firestore";
import { TableOpening } from "../../models/tableOpening";
import { Table } from "../../models/table";
import { Store } from '../../models/store';
import { StoreProvider } from "../store/store";
import { OrderProvider } from "../../providers/order/order";
import { Observable } from "rxjs/Observable";
import moment from 'moment';
import { TableOpeningFamily } from '../../models/tableOpeningFamily';

@Injectable()
export class TableMovementsProvider {
  private storeId: string;
  private tableOpened: TableOpening;
  private tableOpeningCollection: Array<TableOpening>;
  private tableOpeningFamilyCollection: AngularFirestoreCollection<TableOpeningFamily>;
  tablesOpening: Observable<TableOpening>;
  selectedTableOpening : TableOpening;


  constructor(public afs: AngularFirestore,public storeProvider: StoreProvider,public orderProvider: OrderProvider) {
    this.tableOpeningCollection = [];
  }

  // find orders by userId, sort by created time
  init(storeId) {
    

    this.storeId = storeId;
    console.log("mi store id es", storeId);
    this.tableOpeningFamilyCollection = this.afs.collection<TableOpeningFamily>('tableOpeningFamily',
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
    getTableMovementsFromFamily(tableOpeningFamily:TableOpeningFamily){
     for(let tofamily of tableOpeningFamily.tableOpenings){
      this.tableOpeningCollection = [];
      this.getIfTableOpeningFromOrder(tofamily.tableOpeningId).take(1).subscribe( res => {
        this.orderProvider.getOrdersForTable(res).subscribe(orders => {
          res.orders = orders;
          this.tableOpeningCollection.push(res);
        });
      });
     }
    }

    getTableMovements(){
      return this.tableOpeningCollection;
    }

  getIfTableOpeningFromOrder(tableOpeningId){
      return this.afs.doc<TableOpening>('tableOpenings/' + tableOpeningId).valueChanges();
    }

  all() {
    return this.tableOpeningFamilyCollection.snapshotChanges().map(actions => {
      return actions.map(a =>  {
        const data = a.payload.doc.data() as TableOpeningFamily;
        const id = a.payload.doc.id;
        return {id, ...data};
      });
    });
  }

}
