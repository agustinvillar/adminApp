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

  async sendOrderToStoreSR(data: { 
    store: Store, 
    tableNumber: string | Number, 
    orders: Array<ItemSoftRestaurant>, 
    observations?: string
  }) {
    try {
      const token = await this.generalProvider.getJsonWebToken();
      const url = API_URL + 'api/SoftRest/SendOrder';
      const body = { 
        storeId: Number(data.store.softId), 
        tableNumber: data.tableNumber, 
        notes: data.observations || '',
        orders: data.orders
      };
      const options = {
        headers: new HttpHeaders()
          .append('Content-Type', 'application/json')
          .append('Authorization', token)
      };
      return this.http.post<any>(url, body, options).toPromise();

    } catch(e) {        
      const error: ErrorLog = {
        error: JSON.stringify(e),
        page: "ApiStoreProvider",
        function: "sendOrderToStoreSR SRO64",
        module: "adminApp", 
        extraData: JSON.stringify(data.orders)
      }
      this.logProvider.addError(error);
      this.logProvider.logErrors(error);
      this.logProvider.sendErrorViaEmail(error);
    }
  }

  async sendCancelToStoreSR(store: Store, tableNumber: string | Number, orderId: string) {
    try {
      const token = await this.generalProvider.getJsonWebToken();
      const url = API_URL + 'api/SoftRest/CancelOrder';
      const body = { 
        storeId: Number(store.softId), 
        tableNumber: tableNumber.toString(), 
        orderId: orderId
      };
      const options = {
        headers: new HttpHeaders()
          .append('Content-Type', 'application/json')
          .append('Authorization', token),
        body: body
      };
      return this.http.delete<any>(url, options).toPromise();

    } catch(e) {        
      const error: ErrorLog = {
        error: JSON.stringify(e),
        page: "ApiStoreProvider",
        function: "sendCancelToStoreSR SRO66",
        module: "adminApp", 
        extraData: JSON.stringify(orderId)
      }
      this.logProvider.addError(error);
      this.logProvider.logErrors(error);
      this.logProvider.sendErrorViaEmail(error);
    }
  }

  async sendCashPaymentToSR(data: {
    store: Store, 
    totalToPay: Number, 
    tableNumber: string | Number
  }) {
    try {
      const token = await this.generalProvider.getJsonWebToken();
      const url = API_URL + 'api/SoftRest/SendPayment';
      const body = { 
        storeId: Number(data.store.softId), 
        tableNumber: data.tableNumber, 
        monto: data.totalToPay, 
        formapago: PaymentMethod.EFECTIVO, 
        efectivo: true
      };
      const options = {
        headers: new HttpHeaders()
          .append('Content-Type', 'application/json')
          .append('Authorization', token)
      };
      return this.http.post<any>(url, body, options).toPromise();

    } catch(e) {        
      const error: ErrorLog = {
        error: JSON.stringify(e),
        page: "ApiStoreProvider",
        function: "sendPaymentToSR SRP65",
        module: "adminApp"
      }
      this.logProvider.addError(error);
      this.logProvider.logErrors(error);
      this.logProvider.sendErrorViaEmail(error);
    }
  }
  
  async sendTableClosedSR(store: Store, tableNumber: string | Number, tableOpeningId: string) {
    try {
      const token = await this.generalProvider.getJsonWebToken();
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
      return this.http.post<any>(url, body, options).toPromise();

    } catch(e) {        
      const error: ErrorLog = {
        error: JSON.stringify(e),
        page: "ApiStoreProvider",
        function: "sendTableClosedSR SRTC73",
        module: "adminApp"
      }
      this.logProvider.addError(error);
      this.logProvider.logErrors(error);
      this.logProvider.sendErrorViaEmail(error);
    }
  }
}
