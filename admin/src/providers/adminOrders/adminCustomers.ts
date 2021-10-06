import { Injectable } from '@angular/core';
import { AngularFirestore, AngularFirestoreCollection } from 'angularfire2/firestore';

import { AdminCustomer } from '../../models/adminCustomer';
import { RUT_LENGTH } from '../constants';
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

  async get(client) {
    let clients = await this.getAll();
    for (let cli of clients) {
      if (cli.phone == client.phone) return cli;
      if (cli.rut == client.rut && cli.rut.length == RUT_LENGTH) return cli;
    }
  }

  async getAll() {
    let querySnapshot = await this.collection.ref.get();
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