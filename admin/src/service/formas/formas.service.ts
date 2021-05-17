
import { API_URL } from '../../providers/constants';
import { Injectable } from '@angular/core';
import { Storage } from '@ionic/storage';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import moment from 'moment';
import { Events } from 'ionic-angular';
import { JsonWebToken } from '../../models/jwt';
import { IFormas } from './formas.interface';

@Injectable()
export class FormasService {

    private serverTime: string;
    store: any;
    private mService = 'api/FormasVentas/';
    constructor(
        private httpClient: HttpClient,
        private storage: Storage,
        public events: Events

    ) {


    }



    // aqui va la ruta donde mando un condimento y retorna sus formas de venta
    FormaVentByIdxCondimento(idStore: string) {
        return this.getJsonWebToken().then(token => {
            const url = API_URL + this.mService + 'GetMedidasCondimentos/' + idStore
            const options = {
                headers: new HttpHeaders().append('Content-Type', 'application/json').append('Authorization', token),
            }
            return this.httpClient.get(url, options).toPromise();
        })
    }


    FormaVentCondimentosUnidad(idStore: string) {
        return this.getJsonWebToken().then(token => {
            const url = API_URL + this.mService + 'GetFormasVentaUnidadMinima/' + idStore
            const options = {
                headers: new HttpHeaders().append('Content-Type', 'application/json').append('Authorization', token),
            }
            return this.httpClient.get(url, options).toPromise();
        })
    }

    FormaVentCondimentos(idStore: string) {
        return this.getJsonWebToken().then(token => {
            const url = API_URL + this.mService + 'GetFormasVentasCondimento/' + idStore
            const options = {
                headers: new HttpHeaders().append('Content-Type', 'application/json').append('Authorization', token),
            }
            return this.httpClient.get(url, options).toPromise();
        })
    }

    AllMedidasCondimentos(CondimentoId: string) {
        return this.getJsonWebToken().then(token => {
            const url = API_URL + this.mService + 'GetFormasVentasCondimento/' + CondimentoId
            const options = {
                headers: new HttpHeaders().append('Content-Type', 'application/json').append('Authorization', token),
            }
            return this.httpClient.get(url, options).toPromise();
        })
    }


    AllPage(idStore: string) {
        return this.getJsonWebToken().then(token => {
            const url = API_URL + this.mService + 'GetFormasVentas/' + idStore
            const options = {
                headers: new HttpHeaders().append('Content-Type', 'application/json').append('Authorization', token),
            }
            return this.httpClient.get(url, options).toPromise();
        })
    }


    New(Datos: IFormas) {
        return this.getJsonWebToken().then(token => {
            const url = API_URL + this.mService + 'PostFormaVenta'
            const options = { headers: new HttpHeaders().append('Content-Type', 'application/json').append('Authorization', token) };
            const body = JSON.stringify(Datos);
            console.log("json multiple", body)
            return this.httpClient.post<any>(url, body, options).toPromise();
        });
    }

    Update(Datos: IFormas) {
        return this.getJsonWebToken().then(token => {
            const url = API_URL + this.mService + 'UpdateFormaVenta'
            const options = { headers: new HttpHeaders().append('Content-Type', 'application/json').append('Authorization', token) };
            const body = JSON.stringify(Datos);
            return this.httpClient.put<any>(url, body, options).toPromise();
        });
    }


    Delete(FormaVentaId: string) {
        return this.getJsonWebToken().then(token => {
            const url = API_URL + this.mService + 'DeleteFormaVenta/' + FormaVentaId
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
