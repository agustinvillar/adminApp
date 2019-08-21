import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Promotions } from '../../models/promotions';
import { AngularFirestoreCollection, AngularFirestore } from 'angularfire2/firestore';
import { DEFAULT_ITEM_THUMB } from "../constants";
import { StoreProvider } from '../store/store';
import { Store } from '../../models/store';
/*
  Generated class for the PromotionsProvider provider.

  See https://angular.io/guide/dependency-injection for more info on providers
  and Angular DI.
*/
@Injectable()
export class PromotionsProvider {
  private store: Store;
  private storeId: string;
  private promotionsCollection: AngularFirestoreCollection<Promotions>;
  constructor(public afs: AngularFirestore, public storeProvider: StoreProvider) {
    this.store = storeProvider.getCurrent();
  }

  init(storeId){
    this.storeId = storeId;
  }
  all() {
    return this.promotionsCollection.snapshotChanges().map(actions => {
      return actions.map(a => {
        const data = a.payload.doc.data() as Promotions;
        const id = a.payload.doc.id;
        return {id, ...data};
      });
    });
  }
  add(promotions: Promotions) {
    return this.promotionsCollection.add(promotions);
  }
  update(id, promotions: Promotions) {
    return this.afs.doc('promotions/' + id).update(promotions);
  }
  remove(id) {
    return this.afs.doc('promotions/' + id).delete();
  }
}
