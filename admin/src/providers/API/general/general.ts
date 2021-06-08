import { API_URL } from './../../constants';
import { Injectable } from '@angular/core';
import moment from 'moment';
import { Events } from 'ionic-angular';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { JsonWebToken } from '../../../models/jwt';
import { Storage } from '@ionic/storage';
import { Observable } from 'rxjs';


@Injectable()
export class GeneralProvider {
  private dontShowServerDate = false;
  private serverTime: string;
  store: any;

  constructor(private http: HttpClient, public events: Events, private storage: Storage) {
    this.events.subscribe("StoreUpdated", (store) => {
      this.store = store;
    })
  }

  setServerTime(time) {
    this.serverTime = time;
  }

  getCalculatedTime() {
    return moment(this.serverTime, 'YYYY-MM-DD HH:mm:ss');
  }

  getServerTime() {
    const options = { headers: new HttpHeaders().append('Content-Type', 'application/json') };
    if (this.dontShowServerDate) {
      return new Promise<any>(resolve => { resolve(moment()) });
    } else {
      const url = API_URL + 'api/Utils/Date';
      return this.http.get(url, options).toPromise();
    }
  }

  getServerIncrementalAndDate(): Promise<any> {
    return this.getJsonWebToken().then(token => {
      const options = {
        headers: new HttpHeaders()
          .append("Content-Type", "application/json")
          .append("Authorization", token)
      };
      const url = API_URL + "api/Utils/CreateId";
      const body = {};
      return this.http.post(url, body, options).toPromise();
    });
  }


  getImage(qrUrl): Promise<Blob> {
    const url = "https://api.qrserver.com/v1/create-qr-code/?data=" + qrUrl + "&size=300x300";
    return this.http.get(url, { responseType: 'blob' }).toPromise();
  }

  getCurrency() {
    const url = "https://cotizaciones.bcu.gub.uy/wscotizaciones/servlet/awsbcucotizaciones?wsdl";
    return this.http.get(url).subscribe(data => {
      console.log('data of subs',data);
    });
  }


  getServerMoment(dateFormat = "DD-MM-YYYY HH:mm") {
    return this.getServerTime().then(time => {
      let now = moment(time, 'YYYY-MM-DD HH:mm');
      return moment(now.format(), moment.ISO_8601).format(dateFormat);
    });
  }

  getFinanceDataGraphics() {
    return this.getJsonWebToken().then(token => {
      const url = API_URL + 'api/Payments/GetPaymentsToGraphicate'
      const options = {
        headers: new HttpHeaders().append('Content-Type', 'application/json').append('Authorization', token),
        params: new HttpParams().append('storeid', this.store.id)
      };
      return this.http.get(url, options).toPromise();
    })
  }
  getPaymentsList(counter) {
    return this.getJsonWebToken().then(token => {
      const url = API_URL + 'api/Payments/ListOfPayments'
      const options = {
        headers: new HttpHeaders().append('Content-Type', 'application/json').append('Authorization', token),
        params: new HttpParams()
          .append('count', counter)
          .append('storeId', this.store.id)
      }
      return this.http.get(url, options).toPromise();
    })
  }

  getJsonWebToken() {
    return new Promise<string>((resolve, reject) => {
      this.storage.ready().then(() => {
        this.storage.get('token').then(token => {

          if (!token)
            return this.events.publish('LogoutDotNet');

          const jwt = JSON.parse(token) as JsonWebToken;

          let isExpired = true;
          if (jwt && jwt.Expires)
            isExpired = moment(jwt.DateExpires).diff(this.getCalculatedTime(), 'seconds') <= 10

          if (isExpired) {
            const url = API_URL + 'api/Login/RefreshToken';
            const body = { "RefreshToken": jwt.RefreshToken, "AccessToken": jwt.AccessToken };
            const options = { headers: new HttpHeaders({ 'Content-Type': 'application/json' }) };
            this.http.post<JsonWebToken>(url, body, options).subscribe(response => {
              this.storage.set('token', JSON.stringify(response));
              return resolve(response.AccessToken);
            }, error => {
              return this.events.publish('LogoutDotNet');
            })
          } else {
            return resolve(jwt.AccessToken);
          }
        })
      });
    });
  }

  resetPassword(email, password) {
    const url = API_URL + "api/Login/ResetPasswordFirebaseUser";
    const options = {
      headers: new HttpHeaders().append("Content-Type", "application/json")
    };
    const body = { Email: email, NewPassword: password };
    return this.http.post(url, body, options).toPromise();
  }

  resetNewPassword(currentpassword, newpassword) {
    return this.getJsonWebToken().then(token => {
      const url = API_URL + "api/Login/ChangePassword";
      const options = {
        headers: new HttpHeaders().append("Content-Type", "application/json").append('Authorization', token)
      };
      const body = { CurrentPassword: currentpassword, NewPassword: newpassword };
      return this.http.post(url, body, options).toPromise();
    });
  }

  getServerIncremental(): Promise<any> {
    return this.getJsonWebToken().then(token => {
      const options = { headers: new HttpHeaders().append('Content-Type', 'application/json').append('Authorization', token) };
      const url = API_URL + 'api/Utils/Incremental';
      const body = {};
      return this.http.post(url, body, options).toPromise();
    });
  }

}


