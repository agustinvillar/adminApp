
import { API_URL } from '../../providers/constants';
import { Injectable } from '@angular/core';
import { Storage } from '@ionic/storage';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import moment from 'moment';
import { Events } from 'ionic-angular';
import { JsonWebToken } from '../../models/jwt';
import { IItemsCondimentos } from './item-condimento.interface';
import { AngularFirestore, AngularFirestoreCollection } from "angularfire2/firestore";
import { Item } from "../../models/item";
import { DEFAULT_ITEM_THUMB } from "../../providers/constants";
import { StoreProvider } from '../../providers/store/store';

@Injectable()
export class ItemsCondimentosService {
    public defaultItem: Item = {
        storeId: '',
        categoryId: '',
        category: '',
        description: '',
        name: '',
        price: null,
        stock: null,
        thumbnail: DEFAULT_ITEM_THUMB,
        images: [],
        promotions: {
            name: '',
            discount: '',
            activated: false
        },
        isActive: true
    };
    private serverTime: string;
    store: any;
    idStore: any
    private mService = 'api/ItemCondimento/';
    constructor(
        private httpClient: HttpClient,
        private storage: Storage,
        public events: Events,
        public afs: AngularFirestore,
        public storeProvider: StoreProvider,
    ) {
        this.idStore = this.storeProvider.getCurrent().id;
    }

    AllPage(idStore: string) {
        return this.getJsonWebToken().then(token => {
            const url = API_URL + this.mService + 'GetProductosCategorias/' + idStore
            const options = {
                headers: new HttpHeaders().append('Content-Type', 'application/json').append('Authorization', token),
            }
            return this.httpClient.get(url, options).toPromise();
        })
    }


    OndenesDescuento(ItemId: string, idStore: string) {
        console.log('servicio', ItemId, idStore)
        return this.getJsonWebToken().then(token => {
            const url = API_URL + this.mService + 'OrdenarItemCondimento/' + ItemId + '/' + idStore
            const options = {
                headers: new HttpHeaders().append('Content-Type', 'application/json').append('Authorization', token),
            }
            return this.httpClient.get(url, options).toPromise();
        })
    }

    async NewSingle(Datos: any) {
        const body = JSON.stringify(Datos);
        console.log('body post', body)
        return await this.getJsonWebToken().then(token => {
            const url = API_URL + this.mService + 'PostItemCondimento'
            const options = { headers: new HttpHeaders().append('Content-Type', 'application/json').append('Authorization', token) };
            return this.httpClient.post<any>(url, body, options).toPromise();
        });
    }


    New(Datos: any) {
        const Datos2 = JSON.stringify(Datos)
        return this.getJsonWebToken().then(token => {
            const url = API_URL + this.mService + 'PostProductoCategoria'
            const options = { headers: new HttpHeaders().append('Content-Type', 'application/json').append('Authorization', token) };
            return this.httpClient.post<any>(url, Datos, options).toPromise();
        });
    }


    AllxIdDetallesItems(ItemId: string, BOpcion: number) {
        console.log('4', ItemId)
        return this.getJsonWebToken().then(token => {
            const url = API_URL + this.mService + 'GetItem/' + ItemId + '/' + BOpcion
            const options = {
                headers: new HttpHeaders().append('Content-Type', 'application/json').append('Authorization', token),
            }
            return this.httpClient.get(url, options).toPromise();
        })
    }

    Delete(ItemCondimentoId: string) {
        console.log(ItemCondimentoId)
        return this.getJsonWebToken().then(token => {
            const url = API_URL + this.mService + 'DeleteItemCondimento/' + ItemCondimentoId
            const options = {
                headers: new HttpHeaders().append('Content-Type', 'application/json').append('Authorization', token),
            }
            return this.httpClient.delete(url, options).toPromise();
        })
    }

    Update(Datos: any) {
        return this.getJsonWebToken().then(token => {
            const url = API_URL + this.mService + 'UpdateCarga'
            const options = { headers: new HttpHeaders().append('Content-Type', 'application/json').append('Authorization', token) };
            const body = JSON.stringify(Datos);
            return this.httpClient.put<any>(url, body, options).toPromise();
        });
    }

    UpdateArray(Datos: any) {
        const body = JSON.stringify(Datos);
        console.log('UpdateItemCondimento', body)
        return this.getJsonWebToken().then(token => {
            const url = API_URL + this.mService + 'UpdateItemCondimento'
            const options = { headers: new HttpHeaders().append('Content-Type', 'application/json').append('Authorization', token) };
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


    findByCategory(catId) {
        return this.afs.collection<Item>('items', ref => ref.where('categoryId', '==', catId)
            .where('storeId', '==', this.idStore))
            .snapshotChanges().map(actions => {
                return actions.map(a => {
                    const data = a.payload.doc.data() as Item;
                    const id = a.payload.doc.id;
                    return { id, ...data };
                });
            });
    }


}
