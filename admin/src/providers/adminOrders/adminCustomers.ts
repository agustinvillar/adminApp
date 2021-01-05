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
    let ordersRef = this.collection.ref;

    let query;
    if (data.name) query = ordersRef.where('isDeleted', '==', false).where('name', '==', data.name).limit(1);    
    else if (data.rut) query = ordersRef.where('isDeleted', '==', false).where('rut', '==', data.rut).limit(1);    
    else if (data.address) query = ordersRef.where('isDeleted', '==', false).where('address', '==', data.address).limit(1);    
    else if (data.phone) query = ordersRef.where('isDeleted', '==', false).where('phone', '==', data.phone).limit(1);
    else throw({ msg: 'Ingrese datos para buscar.', dontLog: true })

    const querySnapshot = await query.get();

    let customer: AdminCustomer;
    querySnapshot.forEach(doc => {
      customer = doc.data() as AdminCustomer;
      customer.id = doc.id;
    });
    return customer;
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