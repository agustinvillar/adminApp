import { GeneralProvider } from './general/general';
import { API_URL } from './../constants';
import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Store } from '../../models/store';
import { ItemSoftRestaurant } from '../../models/ItemSoftRestaurant';
import { PaymentMethod } from '../../app/enums';
import { ErrorLog } from '../../models/ErrorLog';
import { LogProvider } from '../log/log';

@Injectable()
export class ApiStoreProvider {

  constructor(
    private http: HttpClient, private generalProvider: GeneralProvider, public logProvider: LogProvider
  ) {}

  sendOrderToStoreSR(store: Store, tableNumber: Number, orders: Array<ItemSoftRestaurant>, observations: String) {
    return this.generalProvider.getJsonWebToken().then(token => {
      const url = API_URL + 'api/SoftRest/SendOrder';
      const body = { 
        storeId: Number(store.softId), 
        tableNumber: tableNumber, 
        notes: observations,
        orders: orders
      };
      const options = {
        headers: new HttpHeaders()
          .append('Content-Type', 'application/json')
          .append('Authorization', token)
      };
      return this.http.post<any>(url, body, options).toPromise().catch(e => {        
        const error: ErrorLog = {
          error: JSON.stringify(e),
          page: "ApiStoreProvider",
          function: "sendOrderToStoreSR SRO64",
          module: "mobileApp", 
          extraData: JSON.stringify(orders)
        }
        this.logProvider.addError(error);
        this.logProvider.logErrors(error);
        this.logProvider.sendErrorViaEmail(error);
      });
    });
  }

  sendCashPaymentToSR(store: Store, totalToPay: Number, tableNumber: Number) {
    return this.generalProvider.getJsonWebToken().then(token => {
      const url = API_URL + 'api/SoftRest/SendPayment';
      const body = { 
        storeId: Number(store.softId), 
        tableNumber: tableNumber, 
        monto: totalToPay,
        formapago: PaymentMethod.EFECTIVO, 
        efectivo: true
      };
      const options = {
        headers: new HttpHeaders()
          .append('Content-Type', 'application/json')
          .append('Authorization', token)
      };
      return this.http.post<any>(url, body, options).toPromise().catch(e => {        
        const error: ErrorLog = {
          error: JSON.stringify(e),
          page: "ApiStoreProvider",
          function: "sendPaymentToSR SRP65",
          module: "mobileApp"
        }
        this.logProvider.addError(error);
        this.logProvider.logErrors(error);
        this.logProvider.sendErrorViaEmail(error);
      });
    });
  }
  
  sendTableClosedSR(store: Store, tableNumber, tableOpeningId: string) {
    return this.generalProvider.getJsonWebToken().then(token => {
      const url = API_URL + 'api/SoftRest/CloseTable';
      const body = { 
        storeId: Number(store.softId), 
        tableNumber: tableNumber, 
        tableOpeningId: tableOpeningId 
      }
      const options = {
        headers: new HttpHeaders()
          .append('Content-Type', 'application/json')
          .append('Authorization', token)
      };
      return this.http.post<any>(url, body, options).toPromise().catch(e => {        
        const error: ErrorLog = {
          error: JSON.stringify(e),
          page: "ApiStoreProvider",
          function: "sendTableClosedSR SRTC73",
          module: "mobileApp"
        }
        this.logProvider.addError(error);
        this.logProvider.logErrors(error);
        this.logProvider.sendErrorViaEmail(error);
      });
    });
  }
}
