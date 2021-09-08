import { Injectable } from '@angular/core';
import { AngularFirestore, AngularFirestoreCollection } from "angularfire2/firestore";
import firebase from 'firebase';
import { Events } from 'ionic-angular';
import moment from 'moment';
import { BehaviorSubject, Subscription } from 'rxjs';
import swal from 'sweetalert2';
import * as Enums from '../../app/enums';
import { orderType } from '../../app/enums';
import { CartItem } from '../../models/cart-item';
import { ErrorLog } from '../../models/errorlog';
import { Order } from "../../models/order";
import { OrderFamily } from '../../models/orderFamily';
import { Store } from '../../models/store';
import { TableOpening } from "../../models/tableOpening";
import { TableOpeningFamily } from '../../models/tableOpeningFamily';
import { GeneralProvider } from '../API/general/general';
import { CommonCodeProvider } from '../common-code/common-code';
import { TWELVE_NUMBER } from '../constants';
import { CustomerNotificationProvider } from '../customerNotification/customerNotification';
import { LogProvider } from '../log/log';
import { PaymentProvider } from '../payment/payment';
import { PushNotificationProvider } from '../pushNotifications/pushNotifications';
import { TableProvider } from '../table/table';
const FOUR_HOURS = 4;

@Injectable()
export class OrderProvider {
  private orderCollection: AngularFirestoreCollection<Order>;
  private storeId: string;
  private tableOrders: Array<Order>;
  private takeAwayOrders: Array<Order>;
  private bookingOrders: Array<Order>;
  private store: Store;
  private tableOrderSubscription: Subscription;
  private takeAwayOrderSubscription: Subscription;
  private bookingOrderSubscription: Subscription;
  public tableOrdersSubject: BehaviorSubject<Array<Order>> = new BehaviorSubject<Array<Order>>([]);
  public takeAwayOrdersSubject: BehaviorSubject<Array<Order>> = new BehaviorSubject<Array<Order>>([]);
  public bookingOrdersSubject: BehaviorSubject<Array<Order>> = new BehaviorSubject<Array<Order>>([]);

  constructor(
    public afs: AngularFirestore, public customerNotificationProvider: CustomerNotificationProvider,
    public pushProvider: PushNotificationProvider, public generalProvider: GeneralProvider,
    public logProvider: LogProvider, public commonCodeProvider: CommonCodeProvider, public events: Events,
    public paymentProvider: PaymentProvider, public tableProvider: TableProvider
  ) { }

  init(storeId) {
    this.storeId = storeId;
    let store_sub = this.get(this.storeId).subscribe(store => {
      store_sub.unsubscribe();
      this.store = store;
      // default order by latest
      this.subscribeToTableOrders();
      this.subscribeToTakeAwayOrders();
      this.subscribeToBookingsOrders();

      this.processOrders();
      this.getTakeAwayForStore().subscribe(ta => {
        if (!ta[0].alertShowed) {
          swal({
            type: 'info',
            title: 'Nuevo Pedido recibido!'
          })
          this.updateShowedAlert(ta[0]);
        }
      })
    });
  }

  processOrders() {
    this.events.subscribe("IntervalOneHour", () => {
      if (this.tableOrderSubscription) this.tableOrderSubscription.unsubscribe();
      if (this.takeAwayOrderSubscription) this.takeAwayOrderSubscription.unsubscribe();
      if (this.bookingOrderSubscription) this.bookingOrderSubscription.unsubscribe();
      this.subscribeToTableOrders();
      this.subscribeToTakeAwayOrders();
      this.subscribeToBookingsOrders();
    })
  }

  subscribeToTableOrders() {
    this.tableOrderSubscription = this.getOrdersForDate().subscribe(orders => {
      this.tableOrders = orders;
      this.tableOrdersSubject.next(this.tableOrders);
    });
  }
  subscribeToTakeAwayOrders() {
    this.takeAwayOrderSubscription = this.getTakeAwaydOrders().subscribe(orders => {
      this.takeAwayOrders = orders.filter(order => this.isTaOrDelivery(order));
      this.takeAwayOrdersSubject.next(this.takeAwayOrders);
    });
  }
  subscribeToBookingsOrders() {
    this.bookingOrderSubscription = this.getBookingdOrders().subscribe(orders => {
      this.bookingOrders = orders;
      this.bookingOrdersSubject.next(this.bookingOrders);
    });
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

  cancelBookingOrders(booking) {
    let batch = firebase.firestore().batch();
    let docRef;
    let orders: any = [];
    this.getOrdersForBooking(booking.id).then(res => {
      orders = res;
      let ordersToCancel = orders.filter(order => {
        return order.bookingId == booking.id
      });
      if (ordersToCancel.length > 0) {
        for (let order of ordersToCancel) {
          docRef = this.afs.doc<Order>('orders/' + order.id);
          batch.update(docRef.ref, {
            status: Enums.orderStatus.Cancelado,
            cancelSource: Enums.cancelSource.customer
          });
        }
        return batch.commit();
      }
    });
  }

  async refundBookingOrders(booking){
    let batch = firebase.firestore().batch();
    let docRef;
    let orders: Order[] = await this.getOrdersForBooking(booking.id);
    const ordersToCancel = orders.filter(order => {
      return order.bookingId == booking.id
    });
    if (ordersToCancel.length > 0) {
      for (let order of ordersToCancel) {
        docRef = this.afs.doc<Order>('orders/' + order.id);
        batch.update(docRef.ref, {
          status: Enums.orderStatus.Reembolsado,
          cancelSource: Enums.cancelSource.customer
        });
      }
      return batch.commit();
    }
  }

  //GETS
  get(id: string) {
    return this.afs.doc<Store>('stores/' + id).valueChanges();
  }

  getOrdersForDate() {
    let currentDateMinusTwelve = this.generalProvider.getCalculatedTime().subtract(TWELVE_NUMBER, 'hours').format('YYYY-MM-DD HH:mm');
    let currentDatePlusTwelve = this.generalProvider.getCalculatedTime().add(TWELVE_NUMBER, 'hours').format('YYYY-MM-DD HH:mm');
    return this.afs.collection<Order>('orders',
      ref => ref.where('store.id', '==', this.storeId).where('orderType', "==", Enums.orderType.Mesa).where('orderDate', ">=", currentDateMinusTwelve).where('orderDate', "<", currentDatePlusTwelve).orderBy('orderDate', 'asc')).snapshotChanges().map(actions => {
        return actions.map(a => {
          const data = a.payload.doc.data() as Order;
          const id = a.payload.doc.id;
          return { id, ...data };
        });
      });
  }

  getTakeAwaydOrders() {
    let currentDateMinusFour = this.generalProvider.getCalculatedTime().subtract(FOUR_HOURS, 'hours').format('YYYY-MM-DD HH:mm');
    return this.afs.collection<Order>('orders',
      ref => ref.where('store.id', '==', this.storeId).where('orderDate', ">=", currentDateMinusFour).orderBy('orderDate', 'asc')).snapshotChanges().map(actions => {
        return actions.map(a => {
          const data = a.payload.doc.data() as Order;
          const id = a.payload.doc.id;
          return { id, ...data };
        });
      });
  }

  getTakeAwayForStore() {
    return this.afs.collection<Order>('orders', ref => ref.where('store.id', '==', this.storeId).where('orderType', '==', Enums.orderType.TakeAway).orderBy('orderDate', 'desc')).snapshotChanges().map(actions => {
      return actions.map(a => {
        const data = a.payload.doc.data() as Order;
        const id = a.payload.doc.id;
        return { id, ...data }
      });
    });
  }

  getBookingdOrders() {
    let currentDateMinusTwelve = this.generalProvider.getCalculatedTime().subtract(TWELVE_NUMBER, 'hours').format('YYYY-MM-DD HH:mm');
    let currentDatePlusTwelve = this.generalProvider.getCalculatedTime().add(TWELVE_NUMBER, 'hours').format('YYYY-MM-DD HH:mm');
    return this.afs.collection<Order>('orders',
      ref => ref.where('store.id', '==', this.storeId).where('orderType', "==", Enums.orderType.Reserva).where('orderDate', ">=", currentDateMinusTwelve).where('orderDate', "<", currentDatePlusTwelve).orderBy('orderDate', 'asc')).snapshotChanges().map(actions => {
        return actions.map(a => {
          const data = a.payload.doc.data() as Order;
          const id = a.payload.doc.id;
          return { id, ...data };
        });
      });
  }

  getOrdersForBooking(bookId) {
    let order;
    let orders = [];
    const db = firebase.firestore();
    const collection = db.collection('orders');
    let query = collection.where('store.id', '==', this.storeId).where('bookingId', ">=", bookId);
    return new Promise<Order[]>((resolve, reject) => {
      query.get().then(snapshot => {
        snapshot.forEach(doc => {
          order = doc.data();
          order.id = doc.id;
          orders.push(order);
        });
        resolve(orders);
      });
    });
  }

  getOrderByBookingId(bookId) {
    let order;
    let orders = [];
    const db = firebase.firestore();
    const collection = db.collection('orders');
    let query = collection.where('bookingId', '==', bookId);
    return new Promise((resolve, reject) => {
      query.get().then(snapshot => {
        snapshot.forEach(doc => {
          order = doc.data();
          order.id = doc.id;
          orders.push(order);
        });
        resolve(orders);
      })
    })
  }

  getOrderByTableOpeningId(tableOpeningId){
    let order;
    const collection = firebase.firestore().collection('orders');
    const query = collection.where('tableOpeningId', '==', tableOpeningId).limit(1);
    return new Promise<Order>((resolve, reject)=>{
      query.get().then(snapshot => {
        snapshot.forEach(doc => {
          order = doc.data();
          order.id = doc.id;
          resolve(order);
        });
      })
    })
  }

  getFamilyOrders(family: TableOpeningFamily) {
    return this.getOrdersByFamily(family).then(res => {
      let orders: any = res;
      for (let to of family.tableOpenings) {
        to.orders = orders.filter(o => {
          return o.tableOpeningId == to.id && o.status != Enums.orderStatus.Cancelado;
        });
      }
    })
  }
  getAllFamilyOrdersQuery(famId): Promise<Order[]> {
    let ta;
    let tas = [];
    let query = firebase.firestore().collection('orders').where('tableOpeningFamilyId', '==', famId);
    return new Promise((resolve, reject) => {
      query.get().then(snapshot => {
        snapshot.forEach(doc => {
          ta = doc.data();
          ta.id = doc.id;
          tas.push(ta);
        });
        resolve(tas);
      });
    });
  }
  sortOrdersIntoFamilyOpenings(family: TableOpeningFamily, orders: Array<Order>) {
    for (let to of family.tableOpenings) {
      to.orders = orders.filter(o => {
        return o.tableOpeningId == to.id;
      });
    }
  }

  getOrdersByFamily(family: TableOpeningFamily) {
    let order;
    let orders = [];
    const db = firebase.firestore();
    const collection = db.collection('orders');
    let query = collection.where('store.id', '==', this.storeId).where('tableOpeningFamilyId', "==", family.id);
    return new Promise((resolve, reject) => {
      query.get().then(snapshot => {
        if (!snapshot.empty) {
          snapshot.forEach(doc => {
            order = doc.data();
            order.id = doc.id;
            orders.push(order);
          });
        }
        resolve(orders);
      });
    });
  }

  getAllOrders(start?, end?){
    let order;
    let orders = [];
    let query = null;
    const db = firebase.firestore();
    const collection = db.collection('orders');
    if(start && end)
      query = collection.where('store.id', '==', this.storeId).orderBy('orderDate', 'asc').startAt(start).endAt(end);
    else
      query = collection.where('store.id', '==', this.storeId).orderBy('orderDate', 'asc');
    return new Promise<Order[]>((resolve, reject) => {
      query.get().then(snapshot => {
        if (!snapshot.empty) {
          snapshot.forEach(doc => {
            order = doc.data();
            order.id = doc.id;
            orders.push(order);
          });
        }
        resolve(orders);
      });
    });
  }

  getCurrentShiftBadges() {
    return {
      'bookings': this.bookingOrders && this.bookingOrders.length > 0 ? this.bookingOrders.filter(order => { return (order.orderType === Enums.orderType.Reserva); }).length : 0,
      'tables': this.tableOrders && this.tableOrders.length > 0 ? this.tableOrders.filter(order => { return (!order.closed && order.orderType === Enums.orderType.Mesa); }).length : 0,
      'takeAway': this.takeAwayOrders && this.takeAwayOrders.length > 0 ? this.takeAwayOrders.filter(order => { return (order.orderType === Enums.orderType.TakeAway); }).length : 0,
    }
  }

  getTableOrdersMemory() {
    return this.tableOrders;
  }

  ngOnDestroy() {
    if (this.tableOrderSubscription) this.tableOrderSubscription.unsubscribe();
    if (this.takeAwayOrderSubscription) this.takeAwayOrderSubscription.unsubscribe();
    if (this.bookingOrderSubscription) this.bookingOrderSubscription.unsubscribe();
  }

  textByStatus(order: Order, status: Enums.orderStatus, cancelMotive?: string, paymentFailed?: boolean) {
    let text;
    let qty;
    let moreItems;
    let title;
    if (order.items && order.items.length > 0) {
      qty = order.items[0].quantity;
      text = "Tu orden de ";
      moreItems = order.items.length;
      if (qty > 1) {
        text += qty + "x "
      }
      text += order.items[0].name;
      if (moreItems > 1) {
        text += " y " + moreItems + " items más";
      }
      if (status == Enums.orderStatus.Aceptado) {
        title = "orden aceptada!"
        text += " ha sido aceptada por el restaurante";
      } else if (status == Enums.orderStatus.Preparando) {
        title = "orden en preparación!"
        text += " está siendo preparada por el restaurante";
      } else if (status == Enums.orderStatus.Pronto) {
        title = "Pedido listo para recibir o retirar!"
        text += " está pronta!";
      } else if (status == Enums.orderStatus.Cancelado) {
        if (paymentFailed) {
          title = "Lo sentimos, tu pago fue rechazado."
          text += " ha sido cancelada"
        } else {
          title = "Su orden fue cancelada"
          text += " ha sido cancelada.";
        }
        if (cancelMotive) {
          text += " El motivo es: " + cancelMotive;
        }
      } else if (status == Enums.orderStatus.Servido) {
        title = "Su orden fue servida"
        text += " fue servida. Esperamos que disfrute su comida!";
      }
      return { title: title, text: text };
    }
    throw "No hay items"
  }


  updateStatus(order: Order, status: Enums.orderStatus, incremental, userId: string,
    notify: boolean) {
    return this.afs.doc<Order>('orders/' + order.id).update({
      status: status,
      updatedAt: incremental,
    }).then(() => {
      order.status = status;
      this.updateTableOrders(order);
      if (notify) {
        try {
          let res = this.textByStatus(order, status);
          this.pushProvider.sendPush(res.title, res.text, userId);
          let estimated = '';
          if (order.estimatedTimeTA) {
            estimated = order.estimatedTimeTA;
          }
          this.customerNotificationProvider.notifyCustomerOrder(userId, status, '', estimated);
        } catch (error) {
          if (error) {
            this.generalProvider.getServerIncremental().then(time => {
              let errors: ErrorLog = {
                error: error,
                date: time,
                userId: this.store.id,
                page: "OrderPage",
                function: "search L130",
                module: "adminApp"
              }
              this.logProvider.addError(
                errors
              )
              this.logProvider.logErrors(errors);
              this.logProvider.sendErrorViaEmail(errors);
            });
          }
        }
      }
    });
  }

  updateShowedAlert(order) {
    return this.afs.doc<Order>('orders/' + order.id).update({
      alertShowed: true
    })
  }

  updateStatusRefunded(order: Order, status: Enums.orderStatus, incremental, userId: string, cancelMotive: string, cancelSource: Enums.cancelSource){
    return this.afs.doc<Order>('orders/' + order.id).update({
      status: status,
      updatedAt: incremental,
      cancelMotive: cancelMotive,
      cancelSource: cancelSource,
    }).then(() => {
      order.status = status;
      this.updateTableOrders(order);
      if (cancelMotive != null) {
        try {
          let res = this.textByStatus(order, status, null, cancelSource == Enums.cancelSource.paymentProvider);
          this.pushProvider.sendPush(res.title, res.text, userId);
          this.customerNotificationProvider.notifyCustomerOrder(userId, status, cancelMotive,null, cancelSource);
        } catch (error) {
          this.generalProvider.getServerIncremental().then(time => {
            let errors: ErrorLog = {
              error: error,
              date: time,
              userId: this.store.id,
              page: "OrderPage",
              function: "search L130",
              module: "adminApp"
            }
            this.logProvider.addError(
              errors
            )
            this.logProvider.logErrors(errors);
            this.logProvider.sendErrorViaEmail(errors);
          });
        }
      }
    });
  }
  updateStatusCancel(order: Order, status: Enums.orderStatus, incremental, userId: string, cancelMotive: string, cancelSource: Enums.cancelSource) {
    return this.afs.doc<Order>('orders/' + order.id).update({
      status: status,
      updatedAt: incremental,
      cancelMotive: cancelMotive,
      cancelSource: cancelSource,
    }).then(() => {
      order.status = status;
      this.updateTableOrders(order);
      firebase.firestore().collection("printEvent").add({
        event: Enums.PrintEvents.ORDER_CANCELLED,
        entityId: order.id,
        entityIdArray: null,
        read: false,
      });
      if (cancelMotive != null) {
        try {
          let res = this.textByStatus(order, status, null, cancelSource == Enums.cancelSource.paymentProvider);
          this.pushProvider.sendPush(res.title, res.text, userId);
          this.customerNotificationProvider.notifyCustomerOrder(userId, status, cancelMotive,null, cancelSource);
        } catch (error) {
          this.generalProvider.getServerIncremental().then(time => {
            let errors: ErrorLog = {
              error: error,
              date: time,
              userId: this.store.id,
              page: "OrderPage",
              function: "search L130",
              module: "adminApp"
            }
            this.logProvider.addError(
              errors
            )
            this.logProvider.logErrors(errors);
            this.logProvider.sendErrorViaEmail(errors);
          });
        }
      }
    });
  }

  updateEstimatedTime(order: Order, time: string, incremental) {
    return this.afs.doc<Order>('orders/' + order.id).update({
      estimatedTimeTA: time,
      updatedAt: incremental
    });
  }

  async add(data: {
    items: Array<CartItem>,
    tableOpeningFamilyId: string,
    tableOpening: TableOpening,
    incremental: any,
    store: Store,
    orderNum: any
  }) {
    try {
      let batch = firebase.firestore().batch();
      let orderRef;
      let orders: Order[] = [];
      const now = moment(data.incremental.Date);
<<<<<<< HEAD
      let orderRef = this.afs.collection<Order>("orders").ref.doc();
      const order = {
        userId: data.tableOpening.userId,
        address: data.tableOpening.tableNumberToShow ? data.tableOpening.tableNumberToShow.toString() : data.tableOpening.tableNumber.toString(),
        tableOpeningFamilyId: data.tableOpeningFamilyId,
        tableOpeningId: data.tableOpening.id,
        items: [data.item],
        takeAwayHour: "Resto",
        orderType: orderType.Mesa,
        bookingId: "0",
        guestComment: "",
        madeAt: now.format("YYYY-MM-DD HH:mm"),
        userName: data.tableOpening.userName,
        updatedAt: data.incremental.Date,
        orderDate: now.format("YYYY-MM-DD HH:mm"),
        orderNumber: data.orderNum,
        status: Enums.orderStatus.Preparando,
        total: data.item.total,
        store: {
          id: data.store.id,
          name: data.store.name,
          logoImage: data.store.logoImage || "",
        }
      };
      await this.afs.collection<Order>('orders').add(order);
      this.updateTableOrders(order);
      await firebase
      .firestore()
      .collection("printEvent")
      .add({
        event: Enums.PrintEvents.NEW_TABLE_ORDER,
        entityId: null,
        entityIdArray: [orderRef.id],
        read: false,
      });
      return Promise.resolve(order);
=======
      for (let i of data.items) {
        orderRef = this.afs.collection<Order>('orders').ref.doc();
        let order = {
          id: orderRef.id,
          userId: data.tableOpening.userId,
          address: data.tableOpening.tableNumberToShow ? data.tableOpening.tableNumberToShow.toString() : data.tableOpening.tableNumber.toString(),
          tableOpeningFamilyId: data.tableOpeningFamilyId,
          tableOpeningId: data.tableOpening.id,
          items: [i],
          takeAwayHour: "Resto",
          orderType: orderType.Mesa,
          bookingId: "0",
          guestComment: "",
          madeAt: now.format("YYYY-MM-DD HH:mm"),
          userName: data.tableOpening.userName,
          updatedAt: data.incremental.Date,
          orderDate: now.format("YYYY-MM-DD HH:mm"),
          orderNumber: data.orderNum,
          status: Enums.orderStatus.Preparando,
          total: i.total,
          store: {
            id: data.store.id,
            name: data.store.name,
            logoImage: data.store.logoImage || "",
          }
        };
        orders.push(order);
        batch.set(orderRef, order);
      }
      await batch.commit();
      return Promise.resolve(orders);

>>>>>>> a6a20211c35a7b11adcc3db8c65be6ee395cfa25
    } catch (e) {
      const error: ErrorLog = {
        error: JSON.stringify(e),
        extraData: data ? data.tableOpeningFamilyId : null,
        page: "OrderProvider",
        function: "add A422",
        module: "adminApp"
      }
      this.logProvider.addError(error);
      this.logProvider.logErrors(error);
      this.logProvider.sendErrorViaEmail(error);
      throw (e);
    }
  }

  async addOrderFamily(data: {
    items: Array<CartItem>,
    tableOpening: TableOpening,
    tableOpeningFamilyId: string,
    store: Store,
    increDate: any
  }) {
    try {
      const now = moment(data.increDate.Date);
      await this.afs.collection<OrderFamily>('orderFamily').add({
        userId: data.tableOpening.userId,
        address: data.tableOpening.tableNumberToShow ? data.tableOpening.tableNumberToShow.toString() : data.tableOpening.tableNumber.toString(),
        tableOpeningFamilyId: data.tableOpeningFamilyId,
        takeAwayHour: null,
        orderType: orderType.Mesa,
        bookingId: null,
        madeAt: now.format("YYYY-MM-DD HH:mm"),
        userName: data.tableOpening.userName,
        createdAt: now.toDate().valueOf(),
        orderDate: now.format("YYYY-MM-DD HH:mm"),
        total: 0,
        items: data.items,
        storeId: data.store.id,
        storeName: data.store.name,
        printed: false,
        incremental: data.increDate.Number,
      });
    } catch (e) {
      const error: ErrorLog = {
        error: JSON.stringify(e),
        extraData: data.tableOpeningFamilyId,
        page: "OrderProvider",
        function: "addOrderFamily A423",
        module: "adminApp"
      }
      this.logProvider.addError(error);
      this.logProvider.logErrors(error);
      this.logProvider.sendErrorViaEmail(error);
    }
  }

  async updateTableOrders(order: Order) {
    if (order.tableOpeningFamilyId) {
      const allTableOrders: Order[] = await this.getAllFamilyOrdersQuery(order.tableOpeningFamilyId);
      this.tableProvider.updateOrdersTransaction(order, allTableOrders);
    }
  }

  isTaOrDelivery(order: Order) {
    return [Enums.orderType.TakeAway, Enums.orderType.Delivery].indexOf(order.orderType) !== -1;
  }
}
