import { Injectable } from '@angular/core';
import { AngularFirestore } from 'angularfire2/firestore';
import { BehaviorSubject, Subscription } from 'rxjs';
import firebase from 'firebase';
import moment from 'moment';

import { AdminOrder } from '../../models/adminOrder';
import { AdminTableOrder } from '../../models/adminTableOrder';
import { Store } from '../../models/store';
import { User } from '../../models/user';

import { StoreProvider } from '../store/store';
import * as Enums from '../../app/enums';
import { SettingProvider } from '../setting/setting';
import { CommonCodeProvider } from '../common-code/common-code';

@Injectable()
export class AdminOrdersProvider {
  private storeId;
  private user: User
  private subscribeAll: Subscription;
  private subscribeToTable: Subscription;
  public adminOrdersSubject: BehaviorSubject<AdminOrder[]> = new BehaviorSubject<AdminOrder[]>([]);
  public adminTableOrdersSubject: BehaviorSubject<AdminTableOrder[]> = new BehaviorSubject<AdminTableOrder[]>([]);

  constructor(
    public afs: AngularFirestore, private storeProvider: StoreProvider, private settingsProvider: SettingProvider,
    private commonProvider:CommonCodeProvider,
    ) { }

  init(user: User, storeId: string) {
    this.storeId = storeId;
    this.user = user;
    if (!this.subscribeToTable) {
      this.subscribeToTable = this.allTableOrders(storeId).subscribe(orders =>{
        this.adminTableOrdersSubject.next(orders);
      });
    }
  }

  async initOrderListeners() {
    if (!this.subscribeAll) {
      this.subscribeAll = this.all(this.storeId).subscribe(orders =>
        this.adminOrdersSubject.next(orders)
      );
    }
  }

  all(storeId: string) {
    return this.afs.collection<AdminOrder>(`adminOrders/${storeId}/orders`, ref =>
      ref.orderBy('orderDate', 'asc')
    ).snapshotChanges().map(actions => {
      return actions.filter(a => {
        return !a.payload.doc.data().isDeleted;
      }).map(a => {
        const data = a.payload.doc.data() as AdminOrder;
        const id = a.payload.doc.id;
        return { id, ...data };
      });
    });
  }

  allTableOrders(storeId: string) {
    return this.afs.collection<AdminOrder>(`adminOrders/${storeId}/orders`, ref =>
      ref.where('type', '==', 'Mesa')
    ).snapshotChanges().map(actions => {
      return actions.map(a => {
        const data = a.payload.doc.data() as AdminOrder;
        const id = a.payload.doc.id;
        return { id, ...data };
      });
    });
  }

  addItems(id, items) {
    return this.afs.doc(`adminOrders/${this.storeId}/orders/${id}`).update({
      items: items,
    })
  }

  getAdminOrder(order) {
    return this.afs.doc(`adminOrders/${this.storeId}/orders/${order.id}`).snapshotChanges().map(a => {
      const data = a.payload.data() as AdminOrder;
      const id = a.payload.id;
      return { id, ...data };
    });
  }

  getTableOrdersByDate(storeId: string, from: string, to: string) {
    return this.afs.collection<AdminOrder>(`adminOrders/${storeId}/orders`, ref =>
      ref.where('type', '==', 'Mesa').where('openedAt', '>=', from).where('closed', '==', true).where('openedAt', '<=', to)
    ).snapshotChanges().map(actions => {
      return actions.map(a => {
        const data = a.payload.doc.data() as AdminTableOrder;
        const id = a.payload.doc.id;
        return { id, ...data };
      });
    });
  }


  async addOrder(order: AdminOrder) {
    order.status = Enums.AdminOrderStatus.OPEN;
    order.openedAt = moment().format('YYYY-MM-DD HH:mm');
    order.adminUser = this.user;
    order.storeId = this.storeId;
    order.storeName = this.storeProvider.getCurrent().name;
    order.orderNumber = await this.settingsProvider.getOrderNumber();
    return this.afs.collection(`adminOrders/${this.storeId}/orders`).add(order);
  }

  updateCustomer(order: AdminOrder) {
    return this.afs.doc(`adminOrders/${this.storeId}/orders/${order.id}`).update({
      adminCustomer: order.adminCustomer,
    })
  }

  updateDiscounts(order: AdminOrder) {
    return this.afs.doc(`adminOrders/${this.storeId}/orders/${order.id}`).update({
      discounts: order.discounts,
    })
  }

  updateOrder(order: AdminOrder) {
    return this.afs.doc(`adminOrders/${this.storeId}/orders/${order.id}`).update(order)
  }

  updateDelivery(order: AdminOrder) {
    return this.afs.doc(`adminOrders/${this.storeId}/orders/${order.id}`).update({
      delivery:order.delivery
    })
  }

  addNewItemsToTable(adminTableOrder, list) {
    adminTableOrder.items = list;
    this.commonProvider.calculateAdminOrderTotal(adminTableOrder);
    if(list.length) adminTableOrder.status =  Enums.AdminOrderStatus.OPEN;
    else adminTableOrder.status = this.tableStatus(adminTableOrder);
    return this.updateOrder(adminTableOrder)
  }

  updateStatus(order, status) {
    return this.afs.doc(`adminOrders/${this.storeId}/orders/${order.id}`).update({
      status: status,
      payments:order.payments?order.payments:[],
    })
  }

  deleteOrder(orderId: string) {
    return this.afs.doc(`adminOrders/${this.storeId}/orders/${orderId}`).update({
      isDeleted: true
    })
  }

  createNewTableOrder(table, user, time, store) {
    return {
      storeId: store.id,
      storeName: store.name,
      closed: false,
      status:  Enums.AdminOrderStatus.OPEN,
      type:  Enums.AdminOrderType.TABLE,
      openedAt: time,
      orderNumber: null,
      notes: "",
      adminCustomer: null,
      adminUser: user,
      timeOfLastStatusChanged: time,
      items: [],
      tableNumberId: table.numberId,
      tableNumberToShow: table.numberToShow ? table.numberToShow : table.numberId,
      total:0,
      subTotal:0,
    }
  }

  createOrCloseTableOrder(numberId, busy, order) {
    return firebase.firestore().runTransaction(t => {
      const storeReference = this.afs.doc<Store>('stores/' + this.storeId);
      return t.get(storeReference.ref).then(doc => {
        let storeT = doc.data();
        let table = storeT.tables.find(t => {
          return t.numberId == numberId;
        })
        table.isBusy = busy;
        table.hasMovement = busy;
        table.hasWaiter = false;
        table.openedManually = busy;
        return t.update(storeReference.ref, {
          tables: storeT.tables,
        });
      }).then(async () => {
        let orderRef;
        if (busy) {
          orderRef = this.afs.collection(`adminOrders/${this.storeId}/orders/`).ref.doc();
          order.orderNumber = await this.settingsProvider.getOrderNumber();
          t.set(orderRef, order);
        } else {
          orderRef = this.afs.doc(`adminOrders/${this.storeId}/orders/${order.id}`);
          t.update(orderRef.ref, {
            closed: true,
            status: Enums.AdminOrderStatus.CLOSED,
          });
        }
      });
    });
  }

  tableStatus(adminOrder) {
    let allPaid;
    let allNulled;
    if (!adminOrder.items || !adminOrder.items.length) {
      if (adminOrder.payments && adminOrder.payments.length) {
        allPaid = true;
        allNulled = true;
        for (let payment of adminOrder.payments) {
          if (
            payment.status != Enums.AdminPaymentStatus.PAY_COMPLETED &&
            payment.status != Enums.AdminPaymentStatus.INVOICE_NULLED
          )
            allPaid = false;
          if (payment.status != Enums.AdminPaymentStatus.INVOICE_NULLED)
            allNulled = false;
        }
        if (allPaid) return Enums.AdminOrderStatus.PAYED;
        else if (allNulled) return Enums.AdminOrderStatus.OPEN;
        else return Enums.AdminOrderStatus.BILLED;
      } else {
        return Enums.AdminOrderStatus.EMPTY;
      }
    } else {
      return Enums.AdminOrderStatus.OPEN;
    }
  }
}
