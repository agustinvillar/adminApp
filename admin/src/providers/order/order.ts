import { Injectable } from '@angular/core';
import { Order } from "../../models/order";
import { AngularFirestoreCollection, AngularFirestore } from "angularfire2/firestore";
import { TableOpening } from "../../models/tableOpening";
import moment from 'moment';
import { Events } from 'ionic-angular';
import { Subscription } from 'rxjs';
import firebase from 'firebase';
import Recta from 'recta';
import { OrderFamily } from '../../models/orderFamily';
import { Store } from '../../models/store';
import { SoundsProvider } from '../sounds/sounds';
import * as Enums from '../../app/enums';
import { GeneralProvider } from '../API/general/general';
import { CommonCodeProvider } from '../common-code/common-code';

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
  private store: Store;
  private subscriptionLastUpdated: Subscription;
  private subscriptionLastChild: Subscription;

  constructor(public afs: AngularFirestore, public events: Events, private soundsProvider: SoundsProvider,
    public generalProvider: GeneralProvider, public commonCodeProvider: CommonCodeProvider) {

  }

  init(storeId) {
    this.storeId = storeId;
    this.get(this.storeId).subscribe(store => {
      this.store = store;
      // default order by latest
      this.subscription = this.getOrdersForDate(this.store).subscribe(orders => {
        this.subscription.unsubscribe();
        this.orders = orders;
        this.events.publish("gotOrders");
        this.subscriptionLastUpdated = null;
        this.subscriptionLastUpdated = this.subscribeToLastUpdated().subscribe(res => {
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

        this.subscriptionLastChild = null;
        this.subscriptionLastChild = this.subscribeToLastOrderFamilyChild().subscribe(res => {
          let myOrder = res[0];
          let today = moment();
          console.log(this.store);
          if (myOrder) {
            if (this.store) {
              console.log(this.store);
              if (this.store.allowPrinting) {
                if (myOrder.printed == undefined || myOrder.printed == false) {
                  this.printData(myOrder);
                  this.updatePrintedStatus(myOrder.id, true);
                }
              }
            }
          }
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

  getCurrentShift(store:Store){
    let now = moment(moment(), 'YYYY-MM-DD');
    let nowFormat = now.format('YYYY-MM-DD');
    let nowFormatWithHour = now.format('YYYY-MM-DD HH:mm');
    let storeOpen;
    let storeCloses;
    let openFormatted; 
    let closesFormatted;
    let zeroHourFormatted;
    debugger;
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


  printData(myOrder) {
    let text = "";
    for (let item of myOrder.items) {
      text += item.name + ' x' + item.quantity + ' $' + (item.price * item.quantity) + "\n"
    }
    if (myOrder.status == "pendiente" || myOrder.status == undefined) {
      if (myOrder.orderType == "Mesas") {
        let printer = new Recta(this.store.printHostNumber, '1811');
        printer.open().then(function() {
          printer.align('center')
            .bold(true)
            .mode('doubleHeight', 'doubleWidth', 'emphasized')
            .text('Orden Creada')
            .underline(false)
            .text('')
            .bold(true)
            .text('Mesa Nro: ' + myOrder.address)
            .mode('')
            .underline(false)
            .text('')
            .text('Items')
            .text(text)
            .text('Fecha: ' + myOrder.madeAt)
            .bold(true)
            .text('Usuario: ' + myOrder.userName)
            .text('')
            .underline(false)
            .text('')
            .underline(false)
            .text('')
            .underline(false)
            .text('')
            .underline(false)
            .text('')
            .underline(false)
            .text('')
            .underline(false)
            .text('')
            .underline(false)
            .cut()
            .print()
        });
      }
      if (myOrder.orderType == "Reserva") {
        let printer = new Recta(this.store.printHostNumber, '1811');
        printer.open().then(function() {
          printer.align('center')
            .bold(true)
            .mode('doubleHeight', 'doubleWidth', 'emphasized')
            .text('Orden Creada - Reserva')
            .underline(false)
            .text('')
            .mode('')
            .underline(false)
            .text('')
            .text('Items')
            .text(text)
            .text('Fecha: ' + myOrder.madeAt)
            .bold(true)
            .text('Usuario: ' + myOrder.userName)
            .text('')
            .underline(false)
            .text('')
            .underline(false)
            .text('')
            .underline(false)
            .text('')
            .underline(false)
            .text('')
            .underline(false)
            .text('')
            .underline(false)
            .text('')
            .underline(false)
            .cut()
            .print()
        });
      }
      if (myOrder.orderType == "TakeAway") {
        let printer = new Recta(this.store.printHostNumber, '1811');
        printer.open().then(function() {
          printer.align('center')
            .bold(true)
            .mode('doubleHeight', 'doubleWidth', 'emphasized')
            .text('Orden Creada - TakeAway')
            .text('Fecha: ' + myOrder.madeAt)
            .text('Hora de TakeAway: ' + myOrder.takeAwayHour)
            .mode('')
            .underline(false)
            .text('')
            .text(text)
            .bold(true)
            .text('Usuario: ' + myOrder.userName)
            .text('')
            .underline(false)
            .text('')
            .underline(false)
            .text('')
            .underline(false)
            .text('')
            .underline(false)
            .text('')
            .underline(false)
            .text('')
            .underline(false)
            .text('')
            .underline(false)
            .cut()
            .print()
        });
      }

    }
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
  updateStatus(orderId: string, status: string, incremental) {
    return this.afs.doc<Order>('orders/' + orderId).update({
      status: status,
      updatedAt: incremental,
    });
  }

  updatePrintedStatus(orderId: string, printed: boolean) {
    return this.afs.doc<OrderFamily>('orderFamily/' + orderId).update({
      printed: printed,
    })
  }
}
