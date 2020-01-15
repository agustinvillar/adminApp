import { Injectable } from '@angular/core';
import { Order } from "../../models/order";
import { AngularFirestore, AngularFirestoreCollection } from "angularfire2/firestore";
import { TableOpening } from "../../models/tableOpening";
import moment from 'moment';
import { Events } from 'ionic-angular';
import { Subscription, BehaviorSubject, Observable } from 'rxjs';
import firebase from 'firebase';
import { Store } from '../../models/store';
import { SoundsProvider } from '../sounds/sounds';
import * as Enums from '../../app/enums';
import { GeneralProvider } from '../API/general/general';
import { CommonCodeProvider } from '../common-code/common-code';
import { CustomerNotificationProvider } from '../customerNotification/customerNotification';
import { OrderFamily } from '../../models/orderFamily';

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
  private store: Store;
  private orderSubscription: Subscription;
  public ordersSubject: BehaviorSubject<Array<Order>>;

  constructor(public afs: AngularFirestore, public events: Events, private soundsProvider: SoundsProvider,
    public generalProvider: GeneralProvider, public commonCodeProvider: CommonCodeProvider,
    public customerNotificationProvider: CustomerNotificationProvider) {

  }

  init(storeId) {    
    this.storeId = storeId;
    let store_sub = this.get(this.storeId).subscribe(store => {
      store_sub.unsubscribe();
      this.store = store;
      // default order by latest
      let subscription = this.getOrdersForDate(this.store).subscribe(orders => {
        subscription.unsubscribe();
        this.orders = orders;
        this.events.publish("gotOrders");
        this.subscribeToLastUpdated().subscribe(res => {
          let myOrder = res[0];
          let today = moment(moment(), 'YYYY-MM-DD HH:mm');
          if (myOrder) {
            today.set({ hour: 0, minute: 0, second: 0, millisecond: 0 })
            let date = today.format("YYYY-MM-DD");
            let tomorrow = today.add(1, "days");
            let dateTomorrow = tomorrow.format("YYYY-MM-DD");
            if (myOrder.items && myOrder.items.length > 0 && moment(myOrder.orderDate).format("YYYY-MM-DD") >= date && moment(myOrder.orderDate).format("YYYY-MM-DD") < dateTomorrow) {
              console.log("i GOT AN ITEM", myOrder.items[0].name);
              this.orders = this.orders.filter((order) => {
                return order.id != myOrder.id;
              });

              this.orders.push(myOrder);
              console.log("i added item", this.orders);
              if (myOrder.orderType == Enums.orderType.TakeAway) {
                this.soundsProvider.playTaSound()
              }              
              this.events.publish("OrderWasUpdated", this.orders);
            }
          }
        });

        this.subscribeToLastOrderFamilyChild().subscribe(res => {
          let myOrder = res[0];
          let today = moment();
        });
      });
    });
  }

  get(id: string) {
    return this.afs.doc<Store>('stores/' + id).valueChanges();
  }

  getOrdersForDate(store: Store) {
    let shift = this.getCurrentShift(store);
    return this.afs.collection<Order>('orders',
      ref => ref.where('store.id', '==', this.storeId).where('orderDate', ">=", shift.open).where('orderDate', "<", shift.closes).orderBy('orderDate', 'asc')).snapshotChanges().map(actions => {
        return actions.map(a => {
          const data = a.payload.doc.data() as Order;
          const id = a.payload.doc.id;
          return { id, ...data };
        });
      });
  }
  
  updateStatus(orderId: string, status: Enums.orderStatus, incremental, userId: string, cancelMotive?: string) {
    return this.afs.doc<Order>('orders/' + orderId).update({
      status: status,
      updatedAt: incremental,
    }).then(() => {
      this.customerNotificationProvider.notifyCustomerOrder(userId, status, cancelMotive);      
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
  updateCancelMotive(orderId: string, cancelMotive, incremental, userId: string){
    return this.afs.collection<Order>('orders/').doc(orderId).update({
      cancelMotive: cancelMotive,
      updatedAt: incremental,
    })
  }
  ngOnDestroy() {
    this.orderSubscription.unsubscribe();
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

  subscribeToTakeAwayChanges(storeId: string, status: string) {
    return this.afs.collection<Order>("orders",
      ref => ref.where('store.id', '==', storeId)
        .where('orderType', '==', 'TakeAway')
        .where('status', '==', status))
      .valueChanges();
  }
}
