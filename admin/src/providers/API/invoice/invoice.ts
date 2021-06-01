import { HttpClient, HttpHeaders, HttpParams } from "@angular/common/http";
import { Injectable } from "@angular/core";
import moment, { Moment } from "moment";
import { AdminPaymentStatus } from "../../../app/enums";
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
        console.log(payment.invoice.InvoiceId);
        let data = {
            TicketId: payment.invoice.InvoiceId,
            Curreny: invoice.Currency.UYU,
            TotalAmount: payment.invoice.Total,
        }
        if (payment.isTicket) return this.createTicketNote(data);
        else return this.createInvoiceNote(data);
    }

    nullTable(adminTableOrder) {
        let idTickets = [];
        let idInvoices = [];
        let data;
        for (let payment of adminTableOrder.payments) {
            if (payment.status != AdminPaymentStatus.INVOICE_NULLED) {
                data = {
                    TicketId: payment.invoice.InvoiceId,
                    Curreny: invoice.Currency.UYU,
                    TotalAmount: payment.invoice.Total,
                }
                if (payment.isTicket) idTickets.push(data);
                else idInvoices.push(data);
            }
        }
        debugger;
        return this.createNotes({ idTickets: idTickets, idInvoices: idInvoices })
    }

    createInvoiceNote(data) {
        return this.generalProvider.getJsonWebToken().then(token => {
            const url = API_URL + 'api/Store/InvoiceCreateNote';
            const options = {
                headers: new HttpHeaders().append('Content-Type', 'application/json').append('Authorization', token),
            };
            const body = data;
            return this.http.post<any>(url, body, options).toPromise();
        });
    }
    createTicketNote(data) {
        return this.generalProvider.getJsonWebToken().then(token => {
            const url = API_URL + 'api/Store/TicketCreateNote';
            const options = {
                headers: new HttpHeaders().append('Content-Type', 'application/json').append('Authorization', token),
            };
            const body = data;
            return this.http.post<any>(url, body, options).toPromise();
        });
    }

    validateRUT(rut) {
        return this.generalProvider.getJsonWebToken().then(token => {
            const url = API_URL + 'api/Store/Rut';
            const options = {
                headers: new HttpHeaders().append('Content-Type', 'application/json').append('Authorization', token),
            };
            const body = {
                Rut: rut,
                Validate: false
            }
            return this.http.post<any>(url, body, options).toPromise();
        });
    }

    createNotes(data) {
        return this.generalProvider.getJsonWebToken().then(token => {
            const url = API_URL + 'api/Store/NoteArray';
            const options = {
                headers: new HttpHeaders().append('Content-Type', 'application/json').append('Authorization', token),
            };
            const body = data;
            return this.http.post<any>(url, body, options).toPromise();
        });
    }
}