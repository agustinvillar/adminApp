import { Injectable } from '@angular/core';
import { AngularFirestore, AngularFirestoreCollection } from "angularfire2/firestore";
import firebase from 'firebase'
import { Store } from '../../models/store';
import moment from 'moment';
import { GeneralProvider } from '../../providers/API/general/general';
import { GiftedProduct } from '../../models/giftedProduct';
import { GrantedGift } from '../../models/grantedGift';
import { CommonCodeProvider } from '../common-code/common-code';
@Injectable()
export class GiftedProductsProvider {
  public controlFields: string[] = ['createdBy', 'createdAt', 'updates'];

  constructor(
    public afs: AngularFirestore, public commonCodeProvider: CommonCodeProvider,
    public generalProvider: GeneralProvider
  ) {
  }

  all(storeId) {
    return this.afs.collection<GiftedProduct>('giftedProducts',
      ref => ref.where('store.storeId', '==', storeId)).snapshotChanges().map(actions => {
        return actions.map(a => {
          const data = a.payload.doc.data() as GiftedProduct;
          const id = a.payload.doc.id;
          return { id, ...data };
        });
      });
  }

  allGrantedGift(storeId) {
    return this.afs.collection<GrantedGift>('grantedGifts',
      ref => ref.where('storeId', '==', storeId)).snapshotChanges().map(actions => {
        return actions.map(a => {
          const data = a.payload.doc.data() as GrantedGift;
          const id = a.payload.doc.id;
          return { id, ...data };
        });
      });
  }

  getGrantedGifts(giftId) {
    let gift;
    let gifts = [];
    const db = firebase.firestore();
    const collection = db.collection('grantedGifts');
    let query = collection.where('giftId', '==', giftId)
    return new Promise((resolve, reject) => {
      query.get().then(snapshot => {
        snapshot.forEach(doc => {
          gift = doc.data()
          gift.id = doc.id;
          gifts.push(gift)
        });
        resolve(gifts);
      })
    })
  }

}
