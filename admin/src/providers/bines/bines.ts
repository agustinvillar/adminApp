
import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import firebase from 'firebase/app';
import 'firebase/firestore';
import { AngularFirestore } from 'angularfire2/firestore';
import { Bines } from "../../models/bines";
import { CREDIT_CARD, DEBIT_CARD } from '../message';
import { typeCard } from '../../app/enums';
import { URL_API_BIN } from '../constants';

@Injectable()

export class BinesProvider {


    /**
     * initialize provider
     * @param afs 
     * @param http 
     */
    constructor(
        public afs: AngularFirestore,
        public http: HttpClient
    ) { }

    /**
     * Get all bines and types
     * @returns 
     */
    getBines = async () => {
        return new Promise<Bines[]>((resolve) => {
            let items = [];
            firebase.firestore().collection('bines').get().then(snapshot => {
                snapshot.forEach(doc => {
                    items.push(doc.data() as Bines);
                });
                resolve(items);
            });
        })
    }

    /**
     * get type by BIN
     * @param bines 
     * @param code 
     * @returns 
     */
    getType = async (bines: Bines[], code: string) => {

        let card = await bines.filter((item) => item.code == code ? item : false)[0];

        if (!card) {
            return this.requestApi(code).then((data: any) => {
                this.saveBin(code, data ? data.type : typeCard.CREDIT);
                return data ? this.setType(data.type) : CREDIT_CARD;
            }).catch(() => {
                this.saveBin(code, typeCard.CREDIT);
                return CREDIT_CARD;
            });

        } else {
            return this.setType(card.type);
        }

    }

    /**
     * Set type string
     * @param type 
     * @returns 
     */
    setType = (type: string) => type == typeCard.CREDIT ? CREDIT_CARD : DEBIT_CARD;

    /**
     * Check card type in API
     * @param code 
     * @returns 
     */
    requestApi = async (code: string) => this.http.get(URL_API_BIN + code).toPromise()

    /**
     * Save card type in Bines collection
     * @param code 
     * @param type 
     * @returns 
     */
    saveBin = async (code: string, type: string) => {
        this.afs.doc<Bines>('bines/' + code).set({
            code: code,
            type: type
        });
    }



}