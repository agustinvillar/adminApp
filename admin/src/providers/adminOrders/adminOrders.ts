import { Injectable } from '@angular/core';
import { AngularFirestore } from 'angularfire2/firestore';
import { BehaviorSubject, Subscription } from 'rxjs';

import { AdminOrder } from '../../models/adminOrder';
import { LogProvider } from '../log/log';

@Injectable()
export class AdminOrdersProvider {
  private subscribeAll: Subscription;
  public adminOrdersSubject: BehaviorSubject<Array<AdminOrder>> = new BehaviorSubject<Array<AdminOrder>>([]);

  constructor(
    public afs: AngularFirestore, public logProvider: LogProvider
  ) {}

  async initOrderListeners(storeId: string) {
    if (!this.subscribeAll) {
      this.subscribeAll = this.all(storeId).subscribe(orders => 
        this.adminOrdersSubject.next(orders)
      );
    }
  }

  all(storeId: string) {
    return this.afs.collection<AdminOrder>('adminOrders', ref => 
      ref.where('store.id', '==', storeId)
        .orderBy('orderDate', 'asc')
    ).snapshotChanges().map(actions => {
      return actions.map(a => {
        const data = a.payload.doc.data() as AdminOrder;
        const id = a.payload.doc.id;
        return { id, ...data };
      });
    });
  }

  async getOrders(data: {
    storeId: string,
    phone?: string
  }): Promise<AdminOrder[]> {
    let ordersRef = this.afs.collection<AdminOrder>('adminOrders').ref;

    const query = data.phone ?
      ordersRef.where('store.id', '==', data.storeId)
        .where('adminCustomer.phone', '==', data.phone)
        .orderBy('orderDate', 'asc') :
      ordersRef.where('store.id', '==', data.storeId)
        .orderBy('orderDate', 'asc');

    const querySnapshot = await query.get();

    let orders: AdminOrder[] = [];
    querySnapshot.forEach(doc => {
      let order: AdminOrder = doc.data() as AdminOrder;
      order.id = doc.id;
      orders.push(order);
    });
    return orders;
  }
}