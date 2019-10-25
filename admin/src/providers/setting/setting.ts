import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { AngularFirestore } from 'angularfire2/firestore';
import { adminstatus } from '../../models/adminstatus';
import { Events } from 'ionic-angular';
import { TypeOfUser } from '../../models/typeOfUser';
import { StoreProvider } from '../store/store';

/*
  Generated class for the SettingProvider provider.

  See https://angular.io/guide/dependency-injection for more info on providers
  and Angular DI.
*/

export enum BillingAutorization {
  CHECKING = 0,
  NOT_CONNECTION = 1,
  AUTORIZATION_OK = 2,
  AUTORIZATION_DENIED = 3

}


@Injectable()
export class SettingProvider {

  constructor(public http: HttpClient, public afs: AngularFirestore, public events: Events, private restoProvider: StoreProvider) {
  }
  checkBillingPermission() {
    this.restoGavePermissions().then(status => {
      this.events.publish('mercadopago', status);
    });
  }

  restoGavePermissions(): Promise<BillingAutorization> {
    const url = 'https://localhost:44391/api/Payments/CheckTokenStore';
    return new Promise<BillingAutorization>(resolve => {
      this.http.get(url, { params: { resto_id: this.restoProvider.getCurrent().id } }).subscribe(res => {
        return resolve(BillingAutorization.AUTORIZATION_OK);
      }, error => {
        
        if (error.status == 200)
          return resolve(BillingAutorization.AUTORIZATION_OK);
        if (error.status == 404)
          return resolve(BillingAutorization.AUTORIZATION_DENIED);

        return resolve(BillingAutorization.NOT_CONNECTION);
      });
    });
  }

  adminStatus() {
    this.adminStatus2().subscribe(doc => {
      let adminstatus = doc.statusAdminResto;
      this.events.publish('restostatus', adminstatus);
    })
  }

  adminStatus2() {
    return this.afs.collection('settings').doc<adminstatus>('PlatformStatus').valueChanges();
  }

  getUserTypes() {
    return this.afs.collection('settings').doc<TypeOfUser>('typesOfRestoUsers').valueChanges();
  }
}
