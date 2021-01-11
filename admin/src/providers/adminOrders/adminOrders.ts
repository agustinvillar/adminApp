import { Injectable } from '@angular/core';
import { AngularFirestore } from 'angularfire2/firestore';
import firebase from 'firebase';
import { BehaviorSubject, Subscription } from 'rxjs';

import { Store } from '../../models/store';
import { AdminOrder } from '../../models/adminOrder';
import { AdminTableOrder } from '../../models/adminTableOrder';
import { LogProvider } from '../log/log';
import { AdminOrderStatus, AdminOrderType } from '../../app/enums';

@Injectable()
export class AdminOrdersProvider {
  private storeId;
  private subscribeAll: Subscription;
  private subscribeToTable: Subscription;
  public adminOrdersSubject: BehaviorSubject<AdminOrder[]> = new BehaviorSubject<AdminOrder[]>([]);
  public adminTableOrdersSubject: BehaviorSubject<AdminTableOrder[]> = new BehaviorSubject<AdminTableOrder[]>([]);

  constructor(
    public afs: AngularFirestore, public logProvider: LogProvider
  ) { }

  init(storeId: string) {
    this.storeId = storeId;
    if (!this.subscribeToTable) {
      this.subscribeToTable = this.allTableOrders(storeId).subscribe(orders =>
        this.adminTableOrdersSubject.next(orders)
      );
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

  getAdminOrder(order) {
    return this.afs.doc(`adminOrders/${this.storeId}/orders/${order.id}`).snapshotChanges().map(a => {
      const data = a.payload.data() as AdminOrder;
      const id = a.payload.id;
      return { id, ...data };
    });
  }

  addOrder(order: AdminOrder) {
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
  updateStatus(orderId, status) {
    return this.afs.doc(`adminOrders/${this.storeId}/orders/${orderId}`).update({
      status: status,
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
      status: AdminOrderStatus.OPEN,
      type: AdminOrderType.TABLE,
      openedAt: time,
      orderNumber: Date.now() + '',
      notes: "",
      adminCustomer: null,
      adminUser: user,
      timeOfLastStatusChanged: time,
      items: [],
      tableNumberId: table.numberId,
      tableNumberToShow: table.numberToShow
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
      }).then(() => {
        let orderRef;
        if (busy) {
          orderRef = this.afs.collection(`adminOrders/${this.storeId}/orders/`).ref.doc();
          t.set(orderRef, order);
        } else {
          orderRef = this.afs.doc(`adminOrders/${this.storeId}/orders/${order.id}`);
          t.update(orderRef.ref, {
            closed: true,
            status: AdminOrderStatus.CLOSED,
          });
        }
      });
    });
  }
}
