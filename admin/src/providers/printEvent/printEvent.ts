import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { GeneralProvider } from '../API/general/general';
import { API_URL } from '../constants';
import { PrintEvents } from '../../app/enums';

/**
 * Define endpoint
 */
 const URL_PRINT = `${API_URL}api/print/send`;

@Injectable()
export class PrintEventProvider {

    constructor(
        public http: HttpClient,
        public generalProvider: GeneralProvider,
    ) { }

    /**
     * Send printer event
     * @param Event 
     * @param EntityId 
     * @param EntityIdArray 
     */
    async add(
        Event: PrintEvents,
        EntityId?: string,
        EntityIdArray?: Array<string>) {
        this.generalProvider.getJsonWebToken().then(token => {
            this.http.post(URL_PRINT, {
                Event,
                EntityId,
                EntityIdArray
            }, {
                headers: new HttpHeaders().append('Content-Type', 'application/json')
                .append('Authorization', token)
            }).toPromise().then(() => {
                return true;
            }).catch(() => {
                return false;
            });
        });
    }

}
