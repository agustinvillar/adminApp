import { Payment } from './../../models/payment';
import { API } from './../../app/app.module';
import { StoreProvider } from './../store/store';
import { Injectable } from "@angular/core";
import { HttpClient, HttpHeaders } from "@angular/common/http";

@Injectable()
export class PaymentProvider {


    constructor(private http: HttpClient, private storeProvider: StoreProvider) {
    }

    getPaymentsByStore(from, to) {
        const storeId = this.storeProvider.getCurrent().id;
        if (storeId) {
            const url = API.Url + '/api/Payments/GetPaymentByStore';
            const options = {
                headers: new HttpHeaders({ 'Content-Type': 'application/json' }),
                params: { storeId: storeId, from: from, to: to }
            };
            return this.http.get<Payment[]>(url, options).toPromise();
        }
    }

    refund(paymentId) {
        const url = API.Url + '/api/Payments/Refund';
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
        const url = API.Url + 'api/Payments/Info';
        const type = (tipo == 'TAKE_AWAY' ? "1" : tipo == 'TABLE_OPENING' ? "2" : "3");
        const options = {
            headers: new HttpHeaders({ 'Content-Type': 'application/json' }),
            params: { paymentId: paymentId, tipo: type }
        };
        return this.http.get<any>(url, options).toPromise();
    }

    refundByOrder(orderId) {
        const url = API.Url + '/api/Payments/RefundByOrder';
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

}