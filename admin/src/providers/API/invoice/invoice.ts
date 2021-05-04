import { HttpClient, HttpHeaders } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { API_URL } from "../../constants";
import { GeneralProvider } from "../general/general";
import { InvoiceDto } from "../model/InvoiceDto";



@Injectable()
export class InvoiceProvider {

    constructor(private http: HttpClient, private generalProvider: GeneralProvider) {

    }


    createInvoice(){

    }

    issueInvoice(data: InvoiceDto): Promise<any> {
        return this.generalProvider.getJsonWebToken().then(token => {
            const url = API_URL + '/api/Payments/RefundByOrder';
            const options = { headers: new HttpHeaders().append('Content-Type', 'application/json').append('Authorization', token) };
            const body = data;
            return this.http.post<any>(url, body, options).toPromise();
        });
    }

}