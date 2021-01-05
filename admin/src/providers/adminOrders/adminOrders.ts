import { Injectable } from '@angular/core';
import { AngularFirestore } from "angularfire2/firestore";
import { AdminOrder } from '../../models/adminOrder';
import { BehaviorSubject, Subscription } from 'rxjs';
import { AdminTableOrder } from '../../models/adminTableOrder';

/*
  Generated class for the CategoryProvider provider.

  See https://angular.io/guide/dependency-injection for more info on providers
  and Angular DI.
*/
@Injectable()
export class AdminOrdersProvider {
  private storeId;
  private subscribeAll: Subscription;
  private subscribeToTable : Subscription;
  public adminOrdersSubject: BehaviorSubject<AdminOrder[]> = new BehaviorSubject<AdminOrder[]>([]);
  public adminTableOrdersSubject: BehaviorSubject<AdminTableOrder[]> = new BehaviorSubject<AdminTableOrder[]>([]);

  constructor(public afs: AngularFirestore) {
  }

  init(storeId) {
    this.storeId = storeId;
    this.initOrderListeners(storeId);
  }

  async initOrderListeners(storeId: string) {
    if (!this.subscribeAll) {
      this.subscribeAll = this.all(storeId).subscribe(orders => 
        this.adminOrdersSubject.next(orders)
      );
    }
    debugger
    if(!this.subscribeToTable){
      this.subscribeToTable = this.allTableOrders(storeId).subscribe(orders=>{
        this.adminTableOrdersSubject.next(orders);
      })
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

  addOrder(order: AdminOrder) {
    return this.afs.collection('adminOrders/' + this.storeId + '/orders').add(order);
  }

  updateOrder(order: AdminOrder) {
    return this.afs.collection('adminOrders/' + this.storeId + '/orders/').doc(order.id).update(order);
  }


}
