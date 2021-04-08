
import { API_URL } from './../../providers/constants';
import { Injectable } from '@angular/core';
import { Storage } from '@ionic/storage';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import moment from 'moment';
import { Events } from 'ionic-angular';
import { JsonWebToken } from '../../models/jwt';
import { ICargaDetalles } from './cargadetalles.interface';
import { ICargaCondimentos } from '../cargacondimentos/cargacondimentos.interface';

@Injectable()
export class CargaDetallesService {

    private serverTime: string;
    store: any;
    private mService = 'api/CargaDetalle/';
    constructor(
        private httpClient: HttpClient,
        private storage: Storage,
        public events: Events

    ) {


    }

    AllxIdCarga(idCarga: string) {
        console.log('llega', idCarga)
        return this.getJsonWebToken().then(token => {
            const url = API_URL + this.mService + 'GetDetallesCondimentos/' + idCarga
            const options = {
                headers: new HttpHeaders().append('Content-Type', 'application/json').append('Authorization', token),
            }
            return this.httpClient.get(url, options).toPromise();
        })
    }



    AllPage(idStore: string) {
        return this.getJsonWebToken().then(token => {
            const url = API_URL + this.mService + 'GetDetalles/' + 5
            const options = {
                headers: new HttpHeaders().append('Content-Type', 'application/json').append('Authorization', token),
            }
            return this.httpClient.get(url, options).toPromise();
        })
    }


    New(Datos: any) {
        return this.getJsonWebToken().then(token => {
            const body = JSON.stringify(Datos);
            const url = API_URL + this.mService + 'PostDetalleCarga'
            const options = { headers: new HttpHeaders().append('Content-Type', 'application/json').append('Authorization', token) };
            return this.httpClient.post<any>(url, body, options).toPromise();
        });
    }


    New2(Datos: any) {
        const Datos2 = JSON.stringify(Datos);
        console.log('jsn', Datos2)
        return this.getJsonWebToken().then(token => {
            const url = API_URL + this.mService + 'PostDetalleCargaCondimento'
            const options = { headers: new HttpHeaders().append('Content-Type', 'application/json').append('Authorization', token) };
            return this.httpClient.post<any>(url, Datos2, options).toPromise();
        });
    }

    Update(Datos: any) {
        const body = JSON.stringify(Datos);
        return this.getJsonWebToken().then(token => {
            const url = API_URL + this.mService + 'UpdateCargaCondimento'
            const options = { headers: new HttpHeaders().append('Content-Type', 'application/json').append('Authorization', token) };
            return this.httpClient.put<any>(url, body, options).toPromise();
        });
    }




    Delete(DetalleCargaCondimentoId: string) {
        return this.getJsonWebToken().then(token => {
            const url = API_URL + this.mService + 'DeleteDetalleCarga/' + DetalleCargaCondimentoId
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
