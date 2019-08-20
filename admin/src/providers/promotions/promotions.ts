import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Promotions } from '../../models/promotions';
import { AngularFirestoreCollection, AngularFirestore } from 'angularfire2/firestore';
import { DEFAULT_ITEM_THUMB } from "../constants";
/*
  Generated class for the PromotionsProvider provider.

  See https://angular.io/guide/dependency-injection for more info on providers
  and Angular DI.
*/
@Injectable()
export class PromotionsProvider {

  public promotionsCollection: AngularFirestoreCollection<Promotions>
  private storeId: string;
  public defaultPromotion: Promotions ={
    storeId: '',
    title: '',
    description: '',
    platforms: '',
    date: '',
    thumbnail: DEFAULT_ITEM_THUMB
  }
  public currentPromotion: Promotions;
  constructor(public afs: AngularFirestore) {
    this.currentPromotion = this.defaultPromotion;
  }

  init(storeId) {
    this.storeId = storeId;
    this.promotionsCollection = this.afs.collection<Promotions>('promotions', ref => ref.where('storeId', '==', storeId));
  }

  all(){
    return this.promotionsCollection.snapshotChanges().map(actions => {
      return actions.map(a => {
        const data = a.payload.doc.data() as Promotions;
        const id = a.payload.doc.id;
        return {id, ...data};
      });
    });
  }

  add(promotions: Promotions){
    promotions.storeId = this.storeId;
    promotions = this.setThumbnail(promotions);
    return this.promotionsCollection.add(promotions);
  }

  update(id, promotions: Promotions){
    promotions = this.setThumbnail(promotions);
    return this.afs.doc('promotions/' + id).update(promotions);
  }

  setThumbnail(promotions: Promotions) {
    if (promotions && promotions.images && promotions.images.length) {
      promotions.thumbnail = promotions.images[0].thumbnail;
    }
    return promotions;
  }

  remove(id){
    return this.afs.doc('promotions/' + id).delete();
  }

  setDefaultPromotion(promotions: Promotions) {
    this.currentPromotion = promotions;

    return this.currentPromotion;
  }

  getPromotionsForStore(storeId){
    return this.afs.collection<Promotions>('promotions', ref => ref.where('storeId', '==', storeId)).snapshotChanges().map(actions => {
      return actions.map(a => {
        const data = a.payload.doc.data() as Promotions;
        const id = a.payload.doc.id;
        return {id, ...data};
      });
    });

  }
  createNewDefaultPromotion(){
    let defaultPromotion: Promotions ={
      storeId: '',
      title: '',
      description: '',
      platforms: '',
      date: '',
      thumbnail: DEFAULT_ITEM_THUMB
    };
    return defaultPromotion;
  }
}
