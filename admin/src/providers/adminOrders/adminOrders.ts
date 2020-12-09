import { Injectable } from '@angular/core';
import { AngularFirestore } from 'angularfire2/firestore';
import { BehaviorSubject } from 'rxjs';

import { AdminOrder } from '../../models/adminOrder';
import { LogProvider } from '../log/log';

@Injectable()
export class AdminOrdersProvider {
  public adminOrdersSubject: BehaviorSubject<Array<AdminOrder>> = new BehaviorSubject<Array<AdminOrder>>([]);

  constructor(
    public afs: AngularFirestore, public logProvider: LogProvider
  ) {}

  async initOrderListeners(storeId: string) {
    this.all(storeId).subscribe(orders => 
      this.adminOrdersSubject.next(orders)
    );
  }

  all(storeId: string) {
    return this.afs.collection<AdminOrder>('orders', ref => 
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
    phone?: string,
    address?: string
  }) {
    return this.afs.collection<AdminOrder>('orders', ref => {
      ref.where('store.id', '==', data.storeId);
      if (data.phone) { ref.where('adminCustomer.phone', '==', data.phone); }
      if (data.address) { ref.where('adminCustomer.address', '==', data.address); }
      return ref.orderBy('orderDate', 'asc');
    }).snapshotChanges().map(actions => {
      return actions.map(a => {
        const data = a.payload.doc.data() as AdminOrder;
        const id = a.payload.doc.id;
        return { id, ...data };
      });
    }).toPromise();
  }
}