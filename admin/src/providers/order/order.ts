import { Injectable } from '@angular/core';
import { Order } from "../../models/order";
import { AngularFirestore } from "angularfire2/firestore";
import { TableOpening } from "../../models/tableOpening";
import moment from 'moment';
import { Subscription, BehaviorSubject } from 'rxjs';
import firebase from 'firebase';
import { Store } from '../../models/store';
import * as Enums from '../../app/enums';
import { CustomerNotificationProvider } from '../customerNotification/customerNotification';

/*
 Generated class for the OrderProvider provider.

 See https://angular.io/guide/dependency-injection for more info on providers
 and Angular DI.
 */
@Injectable()
export class OrderProvider {
  private orders: Array<Order>;
  private store: Store;
  private orderSubscription: Subscription;
  public ordersSubject: BehaviorSubject<Array<Order>>;

  constructor(public afs: AngularFirestore, public customerNotificationProvider: CustomerNotificationProvider) { }

  init(storeId) {
    this.ordersSubject = new BehaviorSubject<Array<Order>>([]);
    this.getStore(storeId).take(1).subscribe(store => {
      this.store = store;
      this.orderSubscription = this.getShiftOrders(this.store).subscribe((orders: Order[]) => {
        this.orders = orders;    
        this.ordersSubject.next(this.orders);
      });
    });
  }

  getStore(id: string) {
    return this.afs.doc<Store>('stores/' + id).valueChanges();
  }

  getShiftOrders(store: Store) {
    let shift = this.getCurrentShift(store);
    return this.afs.collection<Order>('orders',
      ref => ref.where('store.id', '==', store.id)
        .where('orderDate', ">=", shift.open)
        .where('orderDate', "<", shift.closes)
        .orderBy('orderDate', 'asc'))
        .snapshotChanges()
        .map(actions => {
          return actions.map(a => {
            const data = a.payload.doc.data() as Order;
            const id = a.payload.doc.id;
            return { id, ...data };
          });
        });
  }

  printData(myOrder) {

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
  
  updateStatus(orderId: string, status: Enums.orderStatus, incremental, userId: string) {
    return this.afs.doc<Order>('orders/' + orderId).update({
      status: status,
      updatedAt: incremental,
    }).then(() => {
      this.customerNotificationProvider.notifyCustomerOrder(userId, status);      
    });
  }

  getCurrentShiftBadges() {
    if (this.orders) {
      return {
        'bookings' : this.orders.filter(order => { return (order.orderType === Enums.orderType.Reserva); }).length,
        'tables' : this.orders.filter(order => { return (order.orderType === Enums.orderType.Mesa); }).length,
        'takeAway' : this.orders.filter(order => { return (order.orderType === Enums.orderType.TakeAway); }).length
      }
    } 
    return { 'bookings': 0, 'tables': 0, 'takeAway': 0 }  
  }

  getCurrentShift(store:Store){
    let now = moment(moment(), 'YYYY-MM-DD');
    let nowFormat = now.format('YYYY-MM-DD');
    let nowFormatWithHour = now.format('YYYY-MM-DD HH:mm');
    let storeOpen;
    let storeCloses;
    let openFormatted; 
    let closesFormatted;
    let zeroHourFormatted;
    if(store.open24Hours){
      storeOpen = moment(nowFormat+" 00:00", 'YYYY-MM-DD HH:mm').add(-2,'hours');
      openFormatted = storeOpen.format('YYYY-MM-DD HH:mm'); 
      storeCloses = now.add(1, 'day');
      closesFormatted = storeCloses.format('YYYY-MM-DD HH:mm'); 
      return {open: openFormatted, closes:closesFormatted}
    }else if(store.secondShift){
      storeOpen = moment(nowFormat+" "+store.secondOpen, 'YYYY-MM-DD HH:mm').add(-2,'hours');
      storeCloses = moment(nowFormat+" "+store.secondCloses, 'YYYY-MM-DD HH:mm');
      if(store.closes < store.open){
        storeCloses.add(1, 'day');
      }
      openFormatted = storeOpen.format('YYYY-MM-DD HH:mm'); 
      closesFormatted = storeCloses.format('YYYY-MM-DD HH:mm'); 
      if(nowFormatWithHour>openFormatted && nowFormatWithHour<closesFormatted){
        return {open: openFormatted, closes:closesFormatted}
      }
    }
    storeOpen = moment(nowFormat+" "+store.open, 'YYYY-MM-DD HH:mm').add(-2,'hours');
    storeCloses = moment(nowFormat+" "+store.closes, 'YYYY-MM-DD HH:mm');
    zeroHourFormatted = moment(nowFormat+" "+'00:00', 'YYYY-MM-DD HH:mm').format('YYYY-MM-DD HH:mm'); 
    if(store.closes < store.open){
      storeCloses.add(1, 'day');
    }
    openFormatted = storeOpen.format('YYYY-MM-DD HH:mm'); 
    closesFormatted = storeCloses.format('YYYY-MM-DD HH:mm'); 
    if(nowFormatWithHour>openFormatted &&nowFormatWithHour<closesFormatted){
      return {open: openFormatted, closes:closesFormatted}
    }else if(nowFormatWithHour>zeroHourFormatted &&nowFormatWithHour<closesFormatted){
      return{open: zeroHourFormatted, closes:closesFormatted}
    }
    return {open: now.format('YYYY-MM-DD HH:mm'), closes: now.add(1, 'day').format('YYYY-MM-DD HH:mm')}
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
  subscribeToLastOrderFamilyChild() {
    return this.afs.collection<OrderFamily>('orderFamily', ref => ref.where('storeId', '==', this.storeId).orderBy("createdAt", "desc").limit(1)).snapshotChanges().map(actions => {
      return actions.map(a => {
        const data = a.payload.doc.data() as OrderFamily;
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
  subscribeToLastCreated(or: Order) {
    let order;
    const db = firebase.firestore();
    const collection = db.collection('orders');
    let query = collection.where('store.id', '==', this.storeId).orderBy("createdAt", "desc").limit(1);
    return new Promise((resolve, reject) => {
      query.get().then(snapshot => {
        snapshot.forEach(doc => {
          order = doc.data();
          order.id = doc.id;
          or = order;
          resolve(or);
        });
      });
    });
  }
  // update order status
  updateStatus(orderId: string, status: Enums.orderStatus, incremental, userId: string, cancelMotive?: string) {
    return this.afs.doc<Order>('orders/' + orderId).update({
      status: status,
      updatedAt: incremental,
    }).then(() => {
      this.customerNotificationProvider.notifyCustomerOrder(userId, status, cancelMotive);      
    });
  }
  updateCancelMotive(orderId: string, cancelMotive, incremental, userId: string){
    return this.afs.collection<Order>('orders/').doc(orderId).update({
      cancelMotive: cancelMotive,
      updatedAt: incremental,
    })
  }

  getCurrentShiftBadges() {
    if (this.orders) {
      return {
        'bookings' : this.orders.filter(order => { return (order.orderType === Enums.orderType.Reserva); }).length,
        'tables' : this.orders.filter(order => { return (order.orderType === Enums.orderType.Mesa); }).length,
        'takeAway' : this.orders.filter(order => { return (order.orderType === Enums.orderType.TakeAway); }).length
      }
    } 
    return { 'bookings': 0, 'tables': 0, 'takeAway': 0 }  
    
  ngOnDestroy() {
    this.orderSubscription.unsubscribe();
  }

}
