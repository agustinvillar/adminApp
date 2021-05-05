import { HttpClient, HttpHeaders } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { API_URL } from "../../constants";
import { GeneralProvider } from "../general/general";
import * as invoice from '../model/InvoiceDto';



@Injectable()
export class InvoiceProvider {

    constructor(private http: HttpClient, private generalProvider: GeneralProvider) {

    }

    createInvoice(){
        let newInvoice = new invoice.InvoiceDto(); 
        newInvoice.Voucher = new invoice.VoucherDto();
        newInvoice.Voucher.PaymentForm = invoice.PaymentForm.Cash;
        newInvoice.Reciever = new invoice.RecieverDto();
        newInvoice.Totals = new invoice.TotalsDto();
        newInvoice.Totals.Curreny = invoice.Currency.UYU;
        newInvoice.Emisor = new invoice.EmisorDto();
        newInvoice.Detail = [];
        return newInvoice;
    }

    issueInvoice(data: invoice.InvoiceDto): Promise<any> {
        return this.generalProvider.getJsonWebToken().then(token => {
            const url = API_URL + '/api/Payments/RefundByOrder';
            const options = { headers: new HttpHeaders().append('Content-Type', 'application/json').append('Authorization', token) };
            const body = data;
            return this.http.post<any>(url, body, options).toPromise();
        });
    }

}