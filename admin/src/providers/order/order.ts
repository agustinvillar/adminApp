import { Injectable } from '@angular/core';
import { Order } from "../../models/order";
import { AngularFirestoreCollection, AngularFirestore } from "angularfire2/firestore";
import { TableOpening } from "../../models/tableOpening";
import moment from 'moment';
import { Events } from 'ionic-angular';
import { Subscription } from 'rxjs';
import firebase from 'firebase';
import { SoundsProvider } from '../sounds/sounds';
import * as Enums from '../../app/enums';
import { GeneralProvider } from '../API/general/general';

/*
 Generated class for the OrderProvider provider.

 See https://angular.io/guide/dependency-injection for more info on providers
 and Angular DI.
 */
@Injectable()
export class OrderProvider {
  private orderCollection: AngularFirestoreCollection<Order>;
  private storeId: string;
  private orders: Array<Order>;
  private subscription: Subscription;


  constructor(public afs: AngularFirestore, public events: Events, private soundsProvider: SoundsProvider,
    public generalProvider: GeneralProvider) {

  }

  init(storeId) {
    this.storeId = storeId;
    // default order by latest
    this.generalProvider.getServerTime().then(time => {
      this.subscription = this.getOrdersForDate(time).subscribe(orders => {
        this.orders = orders;
        this.subscribeToLastUpdated().subscribe(res => {
          let myOrder = res[0];
          this.generalProvider.getServerTime().then(time => {
            let today = moment(time, 'YYYY-MM-DD HH:mm');
            if (myOrder) {
              today.set({ hour: 0, minute: 0, second: 0, millisecond: 0 })
              let date = today.format("YYYY-MM-DD");
              let tomorrow = today.add(1, "days");
              let dateTomorrow = tomorrow.format("YYYY-MM-DD");
              if (myOrder.orderNumber && moment(myOrder.orderDate).format("YYYY-MM-DD") >= date && moment(myOrder.orderDate).format("YYYY-MM-DD") < dateTomorrow) {
                this.orders = this.orders.filter((order) => {
                  return order.createdAt != myOrder.createdAt;
                });
                this.orders.push(myOrder);
                if (myOrder.orderType == Enums.orderType.TakeAway) {
                  this.soundsProvider.playTaSound()
                }
                this.events.publish("OrderWasUpdated", this.orders);
              }
            }
          });
        });
        this.subscription.unsubscribe();
      });
    });
  }


  getOrdersForDate(time) {
    let today = moment(time, 'YYYY-MM-DD HH:mm');
    today.set({ hour: 0, minute: 0, second: 0, millisecond: 0 })
    let date = today.format("YYYY-MM-DD");
    let tomorrow = today.add(1, "days");
    let dateTomorrow = tomorrow.format("YYYY-MM-DD");
    return this.afs.collection<Order>('orders',
      ref => ref.where('store.id', '==', this.storeId).where('orderDate', ">=", date).where('orderDate', "<", dateTomorrow).orderBy('orderDate', 'asc')).snapshotChanges().map(actions => {
        return actions.map(a => {
          const data = a.payload.doc.data() as Order;
          const id = a.payload.doc.id;
          return { id, ...data };
        });
      });
  }

  setOrdersMemory(orders) {
    this.orders = orders;
  }

  addOrderMemory(order) {
    this.orders.push(order);
  }

  getOrdersMemory() {
    return this.orders;
  }

  all() {
    return this.orderCollection.snapshotChanges().map(actions => {
      return actions.map(a => {
        const data = a.payload.doc.data() as Order;
        const id = a.payload.doc.id;
        return { id, ...data };
      });
    });
  }

  getOrdersForTable(tableOpeningId: string, to: TableOpening) {
    let order;
    const db = firebase.firestore();
    const collection = db.collection('orders');
    let query = collection.where('tableOpeningId', '==', tableOpeningId);
    return new Promise((resolve, reject) => {
      query.get().then(snapshot => {
        snapshot.forEach(doc => {
          order = doc.data();
          order.id = doc.id;
          to.orders.push(order);
        });
        resolve(to);
      });
    });
  }

  subscribeToLastChild() {
    return this.afs.collection<Order>('orders', ref => ref.where('store.id', '==', this.storeId).orderBy("createdAt", "desc").limit(1)).snapshotChanges().map(actions => {
      return actions.map(a => {
        const data = a.payload.doc.data() as Order;
        const id = a.payload.doc.id;
        return { id, ...data };
      });
    });
  }

  subscribeToLastUpdated() {
    return this.afs.collection<Order>('orders', ref => ref.where('store.id', '==', this.storeId).orderBy("updatedAt", "desc").limit(1)).snapshotChanges().map(actions => {
      return actions.map(a => {
        const data = a.payload.doc.data() as Order;
        const id = a.payload.doc.id;
        return { id, ...data };
      });
    });
  }
  // update order status
  updateStatus(orderId: string, status: string) {
    return this.generalProvider.getServerIncremental().then(time => {
      return this.afs.doc<Order>('orders/' + orderId).update({
        status: status,
        updatedAt: time,
      });
    });
  }
}
