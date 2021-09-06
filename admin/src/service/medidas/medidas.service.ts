
import { API_URL } from '../../providers/constants';
import { Injectable } from '@angular/core';
import { Storage } from '@ionic/storage';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import moment from 'moment';
import { Events } from 'ionic-angular';
import { JsonWebToken } from '../../models/jwt';
import { IMedidas } from './medidas.interface';

@Injectable()
export class MedidasService {

    private serverTime: string;
    store: any;
    private mService = 'api/Medida/';
    constructor(
        private httpClient: HttpClient,
        private storage: Storage,
        public events: Events

    ) {


    }




    AllPage(idStore: string) {
        return this.getJsonWebToken().then(token => {
            const url = API_URL + this.mService + 'GetMedidas/' + idStore
            const options = {
                headers: new HttpHeaders().append('Content-Type', 'application/json').append('Authorization', token),
            }
            return this.httpClient.get(url, options).toPromise();
        })
    }


    New(Datos: IMedidas) {
        return this.getJsonWebToken().then(token => {
            const url = API_URL + this.mService + 'PostMedida'
            const options = { headers: new HttpHeaders().append('Content-Type', 'application/json').append('Authorization', token) };
            const body = JSON.stringify(Datos);
            console.log('JsonMedidas', body)
            return this.httpClient.post<any>(url, body, options).toPromise();
        });
    }

    Update(Datos: IMedidas) {
        return this.getJsonWebToken().then(token => {
            const url = API_URL + this.mService + 'UpdateMedida'
            const options = { headers: new HttpHeaders().append('Content-Type', 'application/json').append('Authorization', token) };
            const body = JSON.stringify(Datos);
            console.log('update medida', body)
            return this.httpClient.put<any>(url, body, options).toPromise();
        });
    }


    Delete(MedidaId: string) {
        return this.getJsonWebToken().then(token => {
            const url = API_URL + this.mService + 'DeleteMedida/' + MedidaId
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
