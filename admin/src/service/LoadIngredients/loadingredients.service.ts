
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Storage } from '@ionic/storage';
import { Events } from 'ionic-angular';
import moment from 'moment';
import { JsonWebToken } from '../../models/jwt';
import { API_URL } from '../../providers/constants';
import { ILoadIngredients } from './loadingredients.interface';

@Injectable()
export class LoadIngredientsService {

    private serverTime: string;
    store: any;
    private mService = 'api/CargaCondimento/';
    constructor(
        private httpClient: HttpClient,
        private storage: Storage,
        public events: Events

    ) {

    }

    AllPage(idStore: string) {
        return this.getJsonWebToken().then(token => {
            const url = API_URL + this.mService + 'GetCargas/' + idStore
            const options = {
                headers: new HttpHeaders().append('Content-Type', 'application/json').append('Authorization', token),
            }
            return this.httpClient.get(url, options).toPromise();
        })
    }

    ConfirmarCarga(CargaCondimentoId: string) {
        return this.getJsonWebToken().then(token => {
            const url = API_URL + this.mService + 'ConfirmarCargaCondimento/' + CargaCondimentoId
            const options = {
                headers: new HttpHeaders().append('Content-Type', 'application/json').append('Authorization', token),
            }
            return this.httpClient.get(url, options).toPromise();
        })
    }


    New(Datos: ILoadIngredients) {
        return this.getJsonWebToken().then(token => {
            const url = API_URL + this.mService + 'PostCarga'
            const options = { headers: new HttpHeaders().append('Content-Type', 'application/json').append('Authorization', token) };
            const body = JSON.stringify(Datos);
            return this.httpClient.post<any>(url, body, options).toPromise();
        });
    }


    Delete(CargaCondimentoId: string) {
        return this.getJsonWebToken().then(token => {
            const url = API_URL + this.mService + 'DeleteCarga/' + CargaCondimentoId
            const options = {
                headers: new HttpHeaders().append('Content-Type', 'application/json').append('Authorization', token),
            }
            return this.httpClient.delete(url, options).toPromise();
        })
    }

    Update(Datos: ILoadIngredients) {
        return this.getJsonWebToken().then(token => {
            const url = API_URL + this.mService + 'UpdateCarga'
            const options = { headers: new HttpHeaders().append('Content-Type', 'application/json').append('Authorization', token) };
            const body = JSON.stringify(Datos);
            return this.httpClient.put<any>(url, body, options).toPromise();
        });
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
                        isExpired = moment(new Date(jwt.DateExpires)).diff(this.getCalculatedTime(), 'seconds') <= 10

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
