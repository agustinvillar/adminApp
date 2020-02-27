import { ErrorLog } from './../../../models/errorlog';
import { JWT, API_SUPER_USER } from './../../constants';
import { Injectable } from '@angular/core';
import moment from 'moment';
import { Events } from 'ionic-angular';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { SettingProvider } from '../../setting/setting';
import { LogProvider } from '../../log/log';
import { API_URL } from '../../constants';
/*
  Generated class for the ChatProvider provider.

  See https://angular.io/guide/dependency-injection for more info on providers
  and Angular DI.
*/
@Injectable()
export class GeneralProvider {
  private testingEnvironment;
  private dontShowServerDate = false;
  private error: any;
  private store: any;



  constructor(private http: HttpClient, public events: Events, public settingsProvider: SettingProvider,
    public logProvider: LogProvider) {
    this.testingEnvironment = this.settingsProvider.getTestingEnvironment();
    this.events.subscribe("StoreUpdated", (store) =>{
      this.store = store;
    })
  }

  getServerIncremental() {
    return new Promise<any>((resolve, reject) => {
      if (this.testingEnvironment && this.dontShowServerDate) {
        resolve(Date.now);
      } else {
        const url = API_URL + 'api/Utils/Incremental';
        this.http.post(url, '').subscribe(time => {
          resolve(time);
        }, error => {
          reject(error);
        });
      }
    });
  }

  getFinanceDataGraphics() {
    const url = 'https://localhost:44391/api/Payments/GetPaymentsToGraphicate'
    const options = {
      headers: new HttpHeaders({ 'Content-Type': 'application/json' }),
      params: new HttpParams().append('storeid', this.store.id)
    };
    return this.http.get(url, options).toPromise();
  }
  getPaymentsList(counter){
    const url =  'https://localhost:44391/api/Payments/ListOfPayments'
    const options = {
      headers: new HttpHeaders({ 'Content-Type' : 'application/json' }),
      params: new HttpParams()
      .append('count', counter)
      .append('storeId', this.store.id)
      // .append('desde', null)
      // .append('hasta', null)
    }
    return this.http.get(url, options).toPromise();
  }

  sendErrorViaEmail(error) {
    if (this.testingEnvironment == false) {
      const body = {
        "To": ["soporte@menoo.com.uy"],
        "CC": [],
        "CCO": [],
        "Title": `Error en Pagina ${error.module}`,
        "Body": `<h1>Ocurrio un error: </h1><br><p>Error en: ${error.page}</p> <br> <p>Funcion: ${error.function}</p> <br> <p>Detalle: ${error.error}</p><br><p>Usuario: ${error.userId}</p>`,
        "IsHtml": true,
        "DisplayName": "MenooError"
      }
      const options = {
        headers: new HttpHeaders({ 'Content-Type': 'application/json' })
      };
      const url = API_URL + 'api/Messaging/Email';
      return this.http.post(url, body, options).toPromise();
    }
    else {
      return;
    }
  }
  logErrors(error: ErrorLog) {
    let err = [];
    err.push(error);
    const body = {
      Errores: err
    }
    const options = {
      headers: new HttpHeaders({ 'Content-Type': 'application/json' })
    };
    const url = API_URL + 'api/Utils/ErrorLog';
    return this.http.post(url, body, options).toPromise();
  }

  getServerTime() {
    if (this.testingEnvironment && this.dontShowServerDate) {
      return new Promise<any>((resolve, reject) => {
        resolve(moment())
      });
    } else {
      const url = API_URL + 'api/Utils/Date';
      const options = {
        headers: new HttpHeaders({ 'Content-Type': 'application/json' })
      };
      return this.http.get(url, options).toPromise();
    }
  }

  getTokenSuperUser() {
    return new Promise<string>((resolve, reject) => {
      let isExpired = true;

      if (JWT && JWT.Expires)
        isExpired = JWT.Expires.diff(moment(), 'seconds') <= 30

      if (isExpired) {
        const url = API_URL + 'api/Login/Authenticate';
        const body = API_SUPER_USER;
        const options = { headers: new HttpHeaders({ 'Content-Type': 'application/json' }) };
        this.http.post(url, body, options).subscribe(res => {
          JWT.Token = res;
          JWT.Expires = moment().add(JWT.Minutes, 'minutes');
          return resolve(JWT.Token)
        }, error => {
          if (error.Status == 200)
            return resolve(error);
          return reject(error);
        });
      } else {
        return resolve(JWT.Token);
      }
    });
  }
}


