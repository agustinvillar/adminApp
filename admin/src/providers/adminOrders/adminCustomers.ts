import { Injectable } from '@angular/core';
import { AngularFirestore, AngularFirestoreCollection } from 'angularfire2/firestore';

import { AdminCustomer } from '../../models/adminCustomer';
import { StoreProvider } from '../store/store';

@Injectable()
export class AdminCustomersProvider {
  private collection: AngularFirestoreCollection<AdminCustomer>;
  private storeId: string;

  constructor(
    private afs: AngularFirestore, private storeProvider: StoreProvider
  ) {
    this.storeId = this.storeProvider.getCurrent().id;
    this.collection = this.afs.collection<AdminCustomer>(`adminCustomers/${this.storeId}/customers`);
  }

  async get(data: AdminCustomer): Promise<AdminCustomer> {
    let query = this.getQuery(data);
    const querySnapshot = await query.get();

    let customer: AdminCustomer;
    querySnapshot.forEach(doc => {
      customer = doc.data() as AdminCustomer;
      customer.id = doc.id;
    });
    return customer;
  }

  getQuery(data: AdminCustomer) {
    let ordersRef = this.collection.ref;
    let query;
    if (data.name) query = ordersRef.where('isDeleted', '==', false).where('name', '==', data.name)
    else if (data.rut) query = ordersRef.where('isDeleted', '==', false).where('rut', '==', data.rut);
    else if (data.address) query = ordersRef.where('isDeleted', '==', false).where('address', '==', data.address);
    else if (data.phone) query = ordersRef.where('isDeleted', '==', false).where('phone', '==', data.phone);
    else throw ({ msg: 'Ingrese datos para buscar.', dontLog: true })
    return query;
  }

  async search(data: AdminCustomer) {
    let query = this.getQuery(data);
    let querySnapshot = await query.get();
    let customers: Array<AdminCustomer> = [];
    let customer;
    querySnapshot.forEach(doc => {
      customer = doc.data() as AdminCustomer;
      customer.id = doc.id;
      customers.push(customer);
    });
    return customers;
  }



  async add(adminCustomer: AdminCustomer) {
    adminCustomer.isDeleted = false;
    const docRef = await this.collection.add(adminCustomer);
    adminCustomer.id = docRef.id;
  }

  remove(adminCustomer: AdminCustomer) {
    return this.afs.doc(`adminCustomers/${this.storeId}/customers/${adminCustomer.id}`).update({
      isDeleted: true
    })
  }

}