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
  private currentlyClosed;
  private orderSubscription: Subscription;
  public ordersSubject: BehaviorSubject<Array<Order>> = new BehaviorSubject<Array<Order>>([]);

  constructor(public afs: AngularFirestore, public customerNotificationProvider: CustomerNotificationProvider,
    public pushProvider: PushNotificationProvider, public generalProvider: GeneralProvider, public logProvider: LogProvider,
    public commonCodeProvider: CommonCodeProvider) {

  }

  init(storeId) {
    this.storeId = storeId;
    let store_sub = this.get(this.storeId).subscribe(store => {
      store_sub.unsubscribe();
      this.store = store;
      // default order by latest
      if (store.daysSchedule && store.daysSchedule.length > 0) {
        this.getOrdersForDate(this.store).subscribe(orders => {
          this.orders = orders;
          this.ordersSubject.next(this.orders);
        });
      }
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

  getOrdersForDate(store: Store) {
    let shift = this.commonCodeProvider.getCurrentShift(store);
    this.currentlyClosed = shift.currentlyCloses;
    let open = shift.open.format('YYYY-MM-DD HH:mm');
    let closes = shift.closes.format('YYYY-MM-DD HH:mm');
    return this.afs.collection<Order>('orders',
      ref => ref.where('store.id', '==', this.storeId).where('orderDate', ">=", open).where('orderDate', "<", closes).orderBy('orderDate', 'asc')).snapshotChanges().map(actions => {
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

  getFamilyOrders(family: TableOpeningFamily) {
    for (let to of family.tableOpenings) {
      to.orders = this.orders.filter(o => {
        return o.tableOpeningId == to.id;
      });
    }
  }

  getOrdersByFamily(family:TableOpeningFamily){
    let order;
    let orders = [];
    const db = firebase.firestore();
    const collection = db.collection('orders');
    let query = collection.where('store.id', '==', this.storeId).where('tableOpeningFamilyId', ">=", family.id);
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

  getCurrentShiftBadges() {
    if (this.orders) {
      let availableOrders = this.orders.filter(order => { return !order.closed });
      return {
        'bookings': availableOrders.filter(order => { return (order.orderType === Enums.orderType.Reserva); }).length,
        'tables': availableOrders.filter(order => { return (order.orderType === Enums.orderType.Mesa); }).length,
        'takeAway': availableOrders.filter(order => { return (order.orderType === Enums.orderType.TakeAway); }).length
      }
    }
    return { 'bookings': 0, 'tables': 0, 'takeAway': 0 }
  }

  getOrdersMemory() {
    return this.orders;
  }

  ngOnDestroy() {
    this.orderSubscription.unsubscribe();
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
        title = "Orden aceptada!"
        text += " ha sido aceptada por el restaurante";
      } else if (status == Enums.orderStatus.Preparando) {
        title = "Orden en preparación!"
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


  updateStatus(order: Order, status: Enums.orderStatus, incremental, userId: string) {
    return this.afs.doc<Order>('orders/' + order.id).update({
      status: status,
      updatedAt: incremental,
    }).then(() => {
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
    });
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

  subscribeToTakeAwayChanges(storeId: string, status: string) {
    return this.afs.collection<Order>("orders",
      ref => ref.where('store.id', '==', storeId)
        .where('orderType', '==', 'TakeAway')
        .where('status', '==', status))
      .valueChanges();
  }

}
