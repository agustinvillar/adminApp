import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { api } from '../../app/app.module';
import { Events } from 'ionic-angular';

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

  constructor(public http: HttpClient, public events: Events) {
    console.log('Hello SettingProvider Provider');
  }
  checkBillingPermission(restaurant) {
    this.restoGavePermissions(restaurant).then(status => {
      this.events.publish('mercadopago', status);
    });
  }

  restoGavePermissions(restaurant): Promise<BillingAutorization> {
    return new Promise<BillingAutorization>(resolve => {
      this.http.get(api.url + 'MercadoPago/GetTokens', { params: { resto_id: restaurant } }).subscribe((res) => {
        return resolve(BillingAutorization.AUTORIZATION_OK);
      }, async error => {
        //500, token was not created
        if (error.status != 400)
          return resolve(BillingAutorization.NOT_CONNECTION);
        // status != 400 is connection problems
        else
          return resolve(BillingAutorization.AUTORIZATION_DENIED);
      });
    });
  }

}
