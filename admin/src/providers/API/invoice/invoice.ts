import { HttpClient, HttpHeaders, HttpParams } from "@angular/common/http";
import { Injectable } from "@angular/core";
import moment, { Moment } from "moment";
import { AdminPayment } from "../../../models/adminPayment";
import { API_URL } from "../../constants";
import { GeneralProvider } from "../general/general";
import * as invoice from '../model/InvoiceDto';



@Injectable()
export class InvoiceProvider {

    constructor(private http: HttpClient, private generalProvider: GeneralProvider) {

    }

    createInvoice(date: Moment) {
        let newInvoice = new invoice.InvoiceDto();
        newInvoice.Voucher = new invoice.VoucherDto();
        newInvoice.Voucher.PaymentForm = invoice.PaymentForm.Cash;
        newInvoice.Voucher.IssuedDate = moment(date).format('YYYY-MM-DD HH:mm');
        newInvoice.Voucher.DueDate = moment(date).add(1, 'month').format('YYYY-MM-DD HH:mm');
        newInvoice.Totals = new invoice.TotalsDto();
        newInvoice.Totals.Curreny = invoice.Currency.UYU;
        newInvoice.Emisor = new invoice.EmisorDto();
        newInvoice.Items = [];
        return newInvoice;
    }

    issueInvoice(data: invoice.InvoiceDto): Promise<any> {
        return this.generalProvider.getJsonWebToken().then(token => {
            const url = API_URL + 'api/Store/InvoiceCreate';
            const options = { headers: new HttpHeaders().append('Content-Type', 'application/json').append('Authorization', token) };
            const body = data;
            return this.http.post<any>(url, body, options).toPromise();
        });
    }
    issueETicket(data: invoice.InvoiceDto): Promise<any> {
        return this.generalProvider.getJsonWebToken().then(token => {
            const url = API_URL + 'api/Store/TicketCreate';
            const options = { headers: new HttpHeaders().append('Content-Type', 'application/json').append('Authorization', token) };
            const body = data;
            return this.http.post<any>(url, body, options).toPromise();
        });
    }

    nullInvoice(payment: AdminPayment) {
        let data = {
            Curreny: invoice.Currency.UYU,
            Value: payment.invoice.Total,
        }
        if (payment.isTicket) return this.createTicketNote(payment.invoice.Numero, data);
        else return this.createInvoiceNote(payment.invoice.Numero, data);
    }

    createInvoiceNote(invoiceId, data) {
        return this.generalProvider.getJsonWebToken().then(token => {
            const url = API_URL + 'api/Store/InvoiceCreate';
            const options = {
                headers: new HttpHeaders().append('Content-Type', 'application/json').append('Authorization', token),
                params: new HttpParams().append('Id', invoiceId)
            };
            const body = data;
            return this.http.post<any>(url, body, options).toPromise();
        });
    }
    createTicketNote(ticketId, data) {
        return this.generalProvider.getJsonWebToken().then(token => {
            const url = API_URL + 'api/Store/TicketCreate';
            const options = {
                headers: new HttpHeaders().append('Content-Type', 'application/json').append('Authorization', token),
                params: new HttpParams().append('Id', ticketId)
            };
            const body = data;
            return this.http.post<any>(url, body, options).toPromise();
        });
    }
}