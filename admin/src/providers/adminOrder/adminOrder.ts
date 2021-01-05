import { Injectable } from '@angular/core';
import { AngularFirestore } from "angularfire2/firestore";
import firebase from 'firebase';
import { AdminOrder } from '../../models/adminOrder';
import { AdminTableOrder } from '../../models/adminTableOpening';

/*
  Generated class for the CategoryProvider provider.

  See https://angular.io/guide/dependency-injection for more info on providers
  and Angular DI.
*/
@Injectable()
export class AdminOrderProvider {
  private storeId;

  constructor(public afs: AngularFirestore) {
  }


  addOrder(order: AdminOrder) {
    return this.afs.collection('adminOrders/' + this.storeId + '/orders').add(order);
  }

  updateOrder(order: AdminOrder) {
    return this.afs.collection('adminOrders/' + this.storeId + '/orders/').doc(order.id).update(order);
  }

  init(storeId) {
    this.storeId = storeId;
  }
}
