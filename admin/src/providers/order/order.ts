import { Injectable } from '@angular/core';
import { Order } from "../../models/order";
import { AngularFirestoreCollection, AngularFirestore } from "angularfire2/firestore";
import { TableOpening } from "../../models/tableOpening";
import * as firebase from 'firebase';
import moment from 'moment';

/*
 Generated class for the OrderProvider provider.

 See https://angular.io/guide/dependency-injection for more info on providers
 and Angular DI.
 */
@Injectable()
export class OrderProvider {
  private orderCollection: AngularFirestoreCollection<Order>;
  private storeId: string;
  private lastOrder: Order;
  private orders: Array<Order>;


  constructor(public afs: AngularFirestore) {

  }

  init(storeId) {
    this.storeId = storeId;
    // default order by latest
    this.subscribeToLastChild().take(1).subscribe( res => {
      this.lastOrder = res[0];
    });
    let today = moment();
    today.set({hour:0,minute:0,second:0,millisecond:0})
    let date = JSON.parse(JSON.stringify(today));
    let tomorrow = today.add(1, "days");
    let dateTomorrow = JSON.parse(JSON.stringify(tomorrow));
    this.orderCollection = this.afs.collection<Order>('orders',
      ref => ref.where('store.id', '==', this.storeId).where('orderDate', ">=", date).where('orderDate', "<", dateTomorrow).orderBy('orderDate', 'asc'));

      this.all().take(1).subscribe(orders => {
        this.orders = orders;
      });
  }

  setOrdersMemory(orders){
    this.orders = orders;
  }

  addOrderMemory(order){
    this.orders.push(order);
  }
  
  getOrdersMemory(){
    return this.orders;
  }

  all() {
    return this.orderCollection.snapshotChanges().map(actions => {
      return actions.map(a => {
        const data = a.payload.doc.data() as Order;
        const id = a.payload.doc.id;
        return {id, ...data};
      });
    });
  }
  getOrdersForTable(tableOpening: TableOpening){
    return this.afs.collection<Order>('orders', ref => ref.where('tableOpeningId', '==', tableOpening.id))
      .snapshotChanges().map(actions => {
        return actions.map(a => {
          const data = a.payload.doc.data() as Order;
          const id = a.payload.doc.id;
          return {id, ...data};
        });
      });
  }

  subscribeToLastChild(){
    return this.afs.collection<Order>('orders', ref => ref.where('store.id', '==', this.storeId).orderBy("createdAt", "desc").limit(1)).snapshotChanges().map(actions => {
      return actions.map(a => {
        const data = a.payload.doc.data() as Order;
        const id = a.payload.doc.id;
        return {id, ...data};
      });
    });
  }

  subscribeToLastUpdated(){
    return this.afs.collection<Order>('orders', ref => ref.where('store.id', '==', this.storeId).orderBy("updatedAt", "desc").limit(1)).snapshotChanges().map(actions => {
      return actions.map(a => {
        const data = a.payload.doc.data() as Order;
        const id = a.payload.doc.id;
        return {id, ...data};
      });
    });
  }
  // update order status
  updateStatus(orderId: string, status: string) {
    return this.afs.doc<Order>('orders/' + orderId).update({
      status: status,
      updatedAt: Date.now(),
    });
  }

  getByCreatedAtUser(userId){
    return this.afs.collection<Order>('orders', ref => ref.where('userId', '==', userId).orderBy("createdAt", "desc").limit(1)).snapshotChanges().map(actions => {
      return actions.map(a => {
        const data = a.payload.doc.data() as Order;
        const id = a.payload.doc.id;
        return {id, ...data};
      });
    });
  }

  evaluateLastOrderAndUpdate(order: Order){
    if(this.lastOrder.createdAt < order.createdAt){
      this.lastOrder = order;
      return true;
    }
    return false;
  }
}
