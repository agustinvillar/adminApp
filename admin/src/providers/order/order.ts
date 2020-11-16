import { Injectable } from '@angular/core';
import { Order } from "../../models/order";
import { AngularFirestore, AngularFirestoreCollection } from "angularfire2/firestore";
import { TableOpening } from "../../models/tableOpening";
import moment from 'moment';
import { Subscription, BehaviorSubject, Observable } from 'rxjs';
import firebase from 'firebase';
import { Store } from '../../models/store';
import * as Enums from '../../app/enums';
import { CustomerNotificationProvider } from '../customerNotification/customerNotification';
import { PushNotificationProvider } from '../pushNotifications/pushNotifications';
import { GeneralProvider } from '../API/general/general';
import { LogProvider } from '../log/log';
import { ErrorLog } from '../../models/errorlog';
import { CommonCodeProvider } from '../common-code/common-code';
import { TableOpeningFamily } from '../../models/tableOpeningFamily';
import { Events } from 'ionic-angular';
import { TWELVE_NUMBER } from '../constants';
import swal from 'sweetalert2';
import { Item } from '../../models/item';
import { CartItem } from '../../models/cart-item';
import { OrderFamily } from '../../models/orderFamily';
import { PaymentProvider } from '../payment/payment';
const FOUR_HOURS = 4;

/*
 Generated class for the OrderProvider provider.

 See https://angular.io/guide/dependency-injection for more info on providers
 and Angular DI.
 */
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


  constructor(public afs: AngularFirestore, public customerNotificationProvider: CustomerNotificationProvider,
    public pushProvider: PushNotificationProvider, public generalProvider: GeneralProvider, public logProvider: LogProvider,
    public commonCodeProvider: CommonCodeProvider, public events: Events,
    public paymentProvider: PaymentProvider) {

  }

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
            title: 'Nuevo Take Away recibido!'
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
      this.takeAwayOrders = orders;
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
      ref => ref.where('store.id', '==', this.storeId).where('orderType', "==", Enums.orderType.TakeAway).where('orderDate', ">=", currentDateMinusFour).orderBy('orderDate', 'asc')).snapshotChanges().map(actions => {
        return actions.map(a => {
          const data = a.payload.doc.data() as Order;
          const id = a.payload.doc.id;
          return { id, ...data };
        });
      });
  }

  getTakeAwayToday() {
    let currentDate = this.generalProvider.getCalculatedTime().format('YYYY-MM-DD HH:mm');
    let order;
    let orders = [];
    const db = firebase.firestore();
    const collection = db.collection('orders');
    let query = collection.where('store.id', '==', this.storeId).where('orderType', "==", Enums.orderType.TakeAway).where('orderDate', ">=", currentDate);
    return new Promise((resolve, reject) => {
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

  cancelAllTakeAway() {
    return this.getTakeAwayToday().then(async res => {
      let takeAways: any = res;
      try{
        for (let order of takeAways) {
          debugger;
          await this.paymentProvider.refundByOrder(order.id);
          let incre = await this.generalProvider.getServerIncremental()
          await this.updateStatusCancel(order, Enums.orderStatus.Cancelado, incre, order.userId, 'Cancelado por cierre', Enums.cancelSource.restaurant);
        }
      }catch(err){
        throw err;
      }
    }, err=>{
      throw err;
    })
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
    return new Promise((resolve, reject) => {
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

  textByStatus(order: Order, status: Enums.orderStatus, cancelMotive?: string) {
    let text;
    let qty;
    let moreItems;
    let title;
    if (order.items && order.items.length > 0) {
      qty = order.items[0].quantity;
      text = "Su orden de ";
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
        title = "Take Away listo para retirar!"
        text += " está pronta!";
      } else if (status == Enums.orderStatus.Cancelado) {
        title = "Su orden fue cancelada"
        text += " fue cancelada por el restaurante.";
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
                page: "SearchPage",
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

  updateStatusCancel(order: Order, status: Enums.orderStatus, incremental, userId: string, cancelMotive: string, cancelSource: Enums.cancelSource) {
    return this.afs.doc<Order>('orders/' + order.id).update({
      status: status,
      updatedAt: incremental,
      cancelMotive: cancelMotive,
      cancelSource: cancelSource,
    }).then(() => {
      if (cancelMotive != null) {
        try {
          let res = this.textByStatus(order, status);
          this.pushProvider.sendPush(res.title, res.text, userId);
          this.customerNotificationProvider.notifyCustomerOrder(userId, status, cancelMotive);
        } catch (error) {
          this.generalProvider.getServerIncremental().then(time => {
            let errors: ErrorLog = {
              error: error,
              date: time,
              userId: this.store.id,
              page: "SearchPage",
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

  add(item: CartItem, address: string, tableOpeningFamilyId: string, tableOpeningId: string, orderType: string, takeAwayHour: string,
    isBooking: boolean, bookingId: any, bookingDate: any, userName: string, guestComment: any,
    incremental, time, storeId, storeName, logoImage, orderNum, userId) {
    bookingId = bookingId ? bookingId : 0;
    let orderDate;
    let now = moment(time, 'YYYY-MM-DD HH:mm');
    let nowString = now.format("YYYY-MM-DD");
    let nowStringHours = now.format("YYYY-MM-DD HH:mm");
    if (orderType == Enums.orderType.Mesa) {
      takeAwayHour = "Resto";
      orderDate = nowStringHours;
    } else {
      nowString = moment(bookingDate).format("YYYY-MM-DD");
      let orderMoment = moment(nowString + " " + takeAwayHour, "YYYY-MM-DD HH:mm");
      orderDate = orderMoment.format("YYYY-MM-DD HH:mm");
    }
    let items = [];
    items.push(item);
    return this.afs.collection<Order>('orders').add({
      userId: userId,
      address: address,
      tableOpeningFamilyId: tableOpeningFamilyId,
      tableOpeningId: tableOpeningId,
      items: items,
      takeAwayHour: takeAwayHour,
      orderType: orderType,
      bookingId: bookingId,
      guestComment: guestComment,
      madeAt: nowStringHours,
      userName: userName,
      updatedAt: incremental,
      orderDate: orderDate,
      orderNumber: orderNum,
      status: Enums.orderStatus.Preparando,
      total: item.total,
      store: {
        id: storeId,
        name: storeName,
        logoImage: logoImage ? logoImage : "",
      }
    })
  }

  async addOrderFamily(
    items: Array<CartItem>, address: string, tableOpeningFamilyId: string, orderType: string, userId: string, userName: string,
    storeId: string, storeName: string, increDate: any
  ) {
    try {
      let orderDate;
      const now = moment(increDate.Date, 'YYYY-MM-DD HH:mm');
      const nowStringHours = now.format("YYYY-MM-DD HH:mm");
      const time = now.toDate().valueOf();
      orderDate = nowStringHours;
      await this.afs.collection<OrderFamily>('orderFamily').add({
        userId: userId,
        address: address,
        tableOpeningFamilyId: tableOpeningFamilyId,
        takeAwayHour: null,
        orderType: orderType,
        bookingId: null,
        madeAt: nowStringHours,
        userName: userName,
        createdAt: time,
        orderDate: orderDate,
        total: 0,
        items: items,
        storeId: storeId,
        storeName: storeName,
        printed: false,
        incremental: increDate.Number,
      });
    } catch (e) {
      const error: ErrorLog = {
        error: JSON.stringify(e),
        extraData: tableOpeningFamilyId,
        page: "OrderProvider",
        function: "addOrderFamily A423",
        module: "mobileApp"
      }
      this.logProvider.addError(error);
      this.logProvider.logErrors(error);
      this.logProvider.sendErrorViaEmail(error);
    }
  }

}
