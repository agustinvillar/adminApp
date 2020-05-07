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
  public ordersSubject: BehaviorSubject<Array<Order>> = new BehaviorSubject<Array<Order>>([]);

  constructor(public afs: AngularFirestore, public customerNotificationProvider: CustomerNotificationProvider,
    public pushProvider: PushNotificationProvider, public generalProvider: GeneralProvider, public logProvider: LogProvider,
    public commonCodeProvider:CommonCodeProvider) {

  }

  init(storeId) {
    this.storeId = storeId;
    this.get(this.storeId).subscribe(store => {
      this.store = store;
      // default order by latest
      if( this.orderSubscription){
        this.orderSubscription.unsubscribe();
      }
      if (store.daysSchedule && store.daysSchedule.length > 0) {
        this.orderSubscription = this.getOrdersForDate(this.store).subscribe(orders => {
          this.orders = orders;
          this.ordersSubject.next(this.orders);
        });
      }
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

  updateStatus(order: Order, status: Enums.orderStatus, incremental, userId: string) {
    return this.afs.doc<Order>('orders/' + order.id).update({
      status: status,
      updatedAt: incremental,
    }).then(() => {
      try {
        let res = this.textByStatus(order, status);
        this.pushProvider.sendPush(res.title, res.text, userId);
        let estimated = '';
        if(order.estimatedTimeTA){
          estimated = order.estimatedTimeTA;
        }
        this.customerNotificationProvider.notifyCustomerOrder(userId, status, '', estimated);
      } catch (error) {
        if(error){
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

  updateEstimatedTime(order: Order, time: string, incremental){
    return this.afs.doc<Order>('orders/' + order.id).update({
      estimatedTimeTA: time,
      updatedAt: incremental
    });
  }

  getCurrentShiftBadges() {
    if (this.orders) {
      return {
        'bookings': this.orders.filter(order => { return (order.orderType === Enums.orderType.Reserva); }).length,
        'tables': this.orders.filter(order => { return (order.orderType === Enums.orderType.Mesa); }).length,
        'takeAway': this.orders.filter(order => { return (order.orderType === Enums.orderType.TakeAway); }).length
      }
    }
    return { 'bookings': 0, 'tables': 0, 'takeAway': 0 }
  }

  getCurrentShift(store) {
    let now = moment();
    let dayPos = now.day();
    let day = store.daysSchedule[dayPos];
    let nowFormat = now.format('YYYY-MM-DD');
    let nowFormatWithHour = now.format('YYYY-MM-DD HH:mm');
    let storeOpen;
    let storeCloses;
    let openFormatted = moment().subtract(12,'hours').format('YYYY-MM-DD HH:mm');
    let closesFormatted = moment().add(12,'hours').format('YYYY-MM-DD HH:mm');
    let zeroHourFormatted;
    if (day.open24Hours) {
      return { open: openFormatted, closes: closesFormatted }
    } else if (day.secondShift) {
      storeOpen = moment(nowFormat + " " + day.secondOpen, 'YYYY-MM-DD HH:mm');
      storeCloses = moment(nowFormat + " " + day.secondCloses, 'YYYY-MM-DD HH:mm');
      if (this.commonCodeProvider.checkIfIneedToAddOneDay(nowFormat,day.secondOpen, day.secondCloses) && now > storeOpen) {
        storeCloses.add(1, 'day');
      }
      openFormatted = storeOpen.format('YYYY-MM-DD HH:mm');
      closesFormatted = storeCloses.format('YYYY-MM-DD HH:mm');
      if (nowFormatWithHour > openFormatted && nowFormatWithHour < closesFormatted) {
        return { open: openFormatted, closes: closesFormatted }
      }
    }
    storeOpen = moment(nowFormat + " " + day.firstOpen, 'YYYY-MM-DD HH:mm');
    storeCloses = moment(nowFormat + " " + day.firstCloses, 'YYYY-MM-DD HH:mm');
    zeroHourFormatted = moment(nowFormat + " " + '00:00', 'YYYY-MM-DD HH:mm').format('YYYY-MM-DD HH:mm');
    if (this.commonCodeProvider.checkIfIneedToAddOneDay(nowFormat,day.firstOpen, day.firstCloses) && now > storeOpen) {
      storeCloses.add(1, 'day');
    }
    openFormatted = storeOpen.format('YYYY-MM-DD HH:mm');
    closesFormatted = storeCloses.format('YYYY-MM-DD HH:mm');
    if (nowFormatWithHour > openFormatted && nowFormatWithHour < closesFormatted) {
      return { open: openFormatted, closes: closesFormatted }
    } else if (nowFormatWithHour > zeroHourFormatted && nowFormatWithHour < closesFormatted) {
      return { open: zeroHourFormatted, closes: closesFormatted }
    }
    return { open: now.format('YYYY-MM-DD HH:mm'), closes: now.add(1, 'day').format('YYYY-MM-DD HH:mm') }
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

  textByStatus(order: Order, status: Enums.orderStatus, cancelMotive?) {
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
        text += " Esperamos que disfrute su comida!";
      }
      return { title: title, text: text };
    }
    throw "No hay items"
  }

  subscribeToTakeAwayChanges(storeId: string, status: string) {
    return this.afs.collection<Order>("orders",
      ref => ref.where('store.id', '==', storeId)
        .where('orderType', '==', 'TakeAway')
        .where('status', '==', status))
      .valueChanges();
  }
}
