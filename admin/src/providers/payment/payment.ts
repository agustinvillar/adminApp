import { BillingInfo } from './../../models/billingInfo';
import { GeneralProvider } from './../API/general/general';
import { Payment } from './../../models/payment';
import { StoreProvider } from './../store/store';
import { Injectable } from "@angular/core";
import { HttpClient, HttpHeaders, HttpParams } from "@angular/common/http";
import { API_URL } from '../constants';

@Injectable()
export class PaymentProvider {


    constructor(private http: HttpClient, private storeProvider: StoreProvider, private generalProvider: GeneralProvider) {
    }

    getPaymentsByStore(from, to) {
        const storeId = this.storeProvider.getCurrent().id;
        if (storeId) {
            const url = API_URL + '/api/Payments/GetPaymentByStore';
            const options = {
                headers: new HttpHeaders({ 'Content-Type': 'application/json' }),
                params: { storeId: storeId, from: from, to: to }
            };
            return this.http.get<Payment[]>(url, options).toPromise();
        }
    }

    refund(paymentId) {
        const url = API_URL + '/api/Payments/Refund';
        const options = {
            headers: new HttpHeaders({ 'Content-Type': 'application/json' })
        };
        const body = { PaymentId: paymentId };
        return new Promise((resolve, reject) => {
            this.http.post(url, body, options).subscribe(response => {
                resolve()
            }, error => {
                if (error.status == 200)
                    resolve()
                reject()
            });
        });
    }

    getPaymentItems(paymentId, tipo: 'TAKE_AWAY' | 'TABLE_OPENING') {
        const url = API_URL + 'api/Payments/Info';
        const type = (tipo == 'TAKE_AWAY' ? "1" : tipo == 'TABLE_OPENING' ? "2" : "3");
        const options = {
            headers: new HttpHeaders({ 'Content-Type': 'application/json' }),
            params: { paymentId: paymentId, tipo: type }
        };
        return this.http.get<any>(url, options).toPromise();
    }

    refundByOrder(orderId) {
        const url = API_URL + '/api/Payments/RefundByOrder';
        const options = {
            headers: new HttpHeaders({ 'Content-Type': 'application/json' })
        };
        const body = { Id: orderId };
        return new Promise((resolve, reject) => {
            this.http.post(url, body, options).subscribe(response => {
                resolve()
            }, error => {
                if (error.status == 200)
                    resolve()
                reject()
            });
        });
    }

    getBillingInfo(): Promise<BillingInfo> {
        return new Promise<BillingInfo>((resolve, reject) => {
            this.generalProvider.getTokenSuperUser().then(token => {

                const url = API_URL + 'api/Store/BillingDetails';
                const store = this.storeProvider.getCurrent();
                const options = { params: new HttpParams().append('storeId', store.id) };

                this.http.get<BillingInfo>(url, options).subscribe(response => {
                    return resolve(response);
                }, error => {
                    if (error.status == 200)
                        return resolve();
                    return reject(error);
                });
            }).catch(error => {
                return reject(error);
            });
        });
    }

    payWithCash(email, amount, storeId, tipo, propina) {
        const url = API_URL + 'api/Payments/Cash';
        const body = {
          Email: email,
          Amount: amount,
          StoreId: storeId,
          Tipo: tipo,
          IsCreditCard: false,
          Propina: propina
        };
        const options = { headers: new HttpHeaders({ 'Content-Type': 'application/json' }) };
        return this.http.post(url, body, options).toPromise();
      }

    updateFirebaseIdPayment(firebaseId, paymentId) {
        return new Promise((resolve, reject) => {
            const url = API_URL + 'api/Payments/SetFirebaseId';
            const body = {
                FirebaseId: firebaseId,
                PaymentId: paymentId
            };
            const options = {
                headers: new HttpHeaders({ 'Content-Type': 'application/json' })
            };
            this.http.put(url, body, options).subscribe(response => {
                return resolve();
            }, error => {
                if (error.status == 200)
                    return resolve();
                return reject(error);
            });
        });
    }

}