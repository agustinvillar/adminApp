
import { API_URL } from './../../providers/constants';
import { Injectable } from '@angular/core';
import { Storage } from '@ionic/storage';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import moment from 'moment';
import { Events } from 'ionic-angular';
import { JsonWebToken } from '../../models/jwt';
import { IDetalleCondimentoProducto } from './detallecondimentoproducto.interface';


@Injectable()
export class DetallecondimentoProductoService {

    private serverTime: string;
    store: any;
    private mService = 'api/DetalleCondimentoProducto/';
    constructor(
        private httpClient: HttpClient,
        private storage: Storage,
        public events: Events

    ) {


    }




    AllPage(idStore: string) {
        return this.getJsonWebToken().then(token => {
            const url = API_URL + this.mService + 'GetCondimentos/' + idStore
            const options = {
                headers: new HttpHeaders().append('Content-Type', 'application/json').append('Authorization', token),
            }
            return this.httpClient.get(url, options).toPromise();
        })
    }


    New(Datos: IDetalleCondimentoProducto) {
        const body = JSON.stringify(Datos);
        console.log('detacondpropost,PostDetalleCondimentoProducto', body)
        return this.getJsonWebToken().then(token => {
            const url = API_URL + this.mService + 'PostDetalleCondimentoProducto'
            const options = { headers: new HttpHeaders().append('Content-Type', 'application/json').append('Authorization', token) };
            return this.httpClient.post<any>(url, body, options).toPromise();
        });
    }


    async NewSingle(Datos: any) {
        const body = JSON.stringify(Datos);
        console.log('detacondpropost,PostDetalleCondimento', body)
        return await this.getJsonWebToken().then(token => {
            const url = API_URL + this.mService + 'PostDetalleCondimento'
            const options = { headers: new HttpHeaders().append('Content-Type', 'application/json').append('Authorization', token) };
            return this.httpClient.post<any>(url, body, options).toPromise();
        });
    }

    Update(Datos: IDetalleCondimentoProducto) {
        return this.getJsonWebToken().then(token => {
            const url = API_URL + this.mService + 'UpdateCondimento'
            const options = { headers: new HttpHeaders().append('Content-Type', 'application/json').append('Authorization', token) };
            const body = JSON.stringify(Datos);
            return this.httpClient.put<any>(url, body, options).toPromise();
        });
    }


    Delete(DetalleCondimentoProductoId: string) {
        return this.getJsonWebToken().then(token => {
            const url = API_URL + this.mService + 'DeleteDetalleCondimentoProducto/' + DetalleCondimentoProductoId
            const options = {
                headers: new HttpHeaders().append('Content-Type', 'application/json').append('Authorization', token),
            }
            return this.httpClient.delete(url, options).toPromise();
        })
    }



    getJsonWebToken() {
        return new Promise<string>((resolve, reject) => {
            this.storage.ready().then(() => {
                this.storage.get('token').then(token => {

                    if (!token)
                        return this.events.publish('LogoutDotNet');
                    const jwt = JSON.parse(token) as JsonWebToken;
                    let isExpired = true;
                    if (jwt && jwt.Expires)
                        isExpired = moment(jwt.DateExpires).diff(this.getCalculatedTime(), 'seconds') <= 10

                    if (isExpired) {
                        const url = API_URL + 'api/Login/RefreshToken';
                        const body = { "RefreshToken": jwt.RefreshToken, "AccessToken": jwt.AccessToken };
                        const options = { headers: new HttpHeaders({ 'Content-Type': 'application/json' }) };
                        this.httpClient.post<JsonWebToken>(url, body, options).subscribe(response => {
                            this.storage.set('token', JSON.stringify(response));
                            return resolve(response.AccessToken);
                        }, error => {
                            return this.events.publish('LogoutDotNet');
                        })
                    } else {
                        return resolve(jwt.AccessToken);
                    }
                })
            });
        });
    }
    getCalculatedTime() {
        return moment(this.serverTime, 'YYYY-MM-DD HH:mm:ss');
    }




}
