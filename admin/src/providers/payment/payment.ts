import { Payment } from './../../models/payment';
import { API } from './../../app/app.module';
import { StoreProvider } from './../store/store';
import { Injectable } from "@angular/core";
import { HttpClient, HttpHeaders } from "@angular/common/http";

@Injectable()
export class PaymentProvider {

    constructor(private http: HttpClient, private storeProvider: StoreProvider) {
    }

    getPaymentsByStore(days) {
        const storeId = this.storeProvider.getCurrent().id;
        if (storeId) {
            const url = API.Url + '/api/Payments/GetPaymentByStore';
            const options = {
                headers: new HttpHeaders({ 'Content-Type': 'application/json' }),
                params: { storeId: storeId, days: days }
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

}