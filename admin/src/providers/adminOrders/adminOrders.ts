import { Injectable } from '@angular/core';
import { AngularFirestore } from 'angularfire2/firestore';
import { BehaviorSubject, Subscription } from 'rxjs';

import { AdminOrder } from '../../models/adminOrder';
import { LogProvider } from '../log/log';

@Injectable()
export class AdminOrdersProvider {
  private subscribeAll: Subscription;
  public adminOrdersSubject: BehaviorSubject<AdminOrder[]> = new BehaviorSubject<AdminOrder[]>([]);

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
    return this.afs.collection<AdminOrder>(`adminOrders/${storeId}/orders`, ref => 
      ref.orderBy('orderDate', 'asc')
    ).snapshotChanges().map(actions => {
      return actions.map(a => {
        const data = a.payload.doc.data() as AdminOrder;
        const id = a.payload.doc.id;
        return { id, ...data };
      });
    });
  }
}