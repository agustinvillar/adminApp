import { Injectable } from '@angular/core';
import { AngularFirestore } from "angularfire2/firestore";
import firebase from 'firebase';
import { paymentMethodsICG } from '../../models/paymentMethodsICG';

@Injectable()
export class ICGProvider {

    private collection = 'paymentMethodsICG';

    constructor(public afs: AngularFirestore) { }

    /**
     * get all Payments by storeId
     * @returns 
     */
    async get(storeId: string) {
        let payments = [];
        let query = firebase.firestore().collection(this.collection).where('storeId', '==', storeId);
        return new Promise<paymentMethodsICG[]>((resolve) => {
            query.get().then(snapshot => {
                snapshot.forEach(doc => {
                    payments.push(doc.data());
                });
                resolve(payments);
            })
        })
    }
    /**
     * add Payment code
     * @param payment 
     */
    async addPayment(payment: paymentMethodsICG) {
        payment.id = this.afs.collection<paymentMethodsICG>(this.collection).ref.doc().id;
        return this.afs.doc(`${this.collection}/${payment.id}`).set(payment);
    }
    /**
     * Update payment code
     * @param id 
     * @param payment 
     * @returns 
     */
    async updatePayment(id: string, payment: paymentMethodsICG) {
        return this.afs.doc(`${this.collection}/${id}`).update(payment);
    }
    /**
     * delete Payment
     * @param id
     */
    async deletePayment(id: string) {
        return this.afs.doc(`${this.collection}/${id}`).delete();
    }

}