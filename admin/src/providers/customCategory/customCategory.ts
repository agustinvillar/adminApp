import { Injectable } from '@angular/core';
import { CustomCategory } from "../../models/customCategory";
import { AngularFirestore } from "angularfire2/firestore";
import { DEFAULT_ITEM_THUMB } from "../constants";
import firebase from 'firebase';

/*
  Generated class for the CategoryProvider provider.

  See https://angular.io/guide/dependency-injection for more info on providers
  and Angular DI.
*/
@Injectable()
export class CustomCategoryProvider {
  private storeId;

  constructor(public afs: AngularFirestore) {
  }

  init(storeId) {
    this.storeId = storeId;
  }

  createDefaultCategory() {
    return {
      "storeId": '',
      "name": '',
      "systemCategories": [],
      "photo": DEFAULT_ITEM_THUMB
    }
  }

  all() {
    return this.afs.collection<CustomCategory>('customCategories', ref =>
      ref.where('storeId', '==', this.storeId).orderBy("name", "asc")
    ).snapshotChanges().map(actions => {
      return actions.map(a => {
        const data = a.payload.doc.data() as CustomCategory;
        const id = a.payload.doc.id;
        return { id, ...data };
      });
    });
  }

  getAllCustomCategories() {
    let customCategories = [];
    let ccat;
    const db = firebase.firestore();
    const collection = db.collection('customCategories');
    let query = collection.where('storeId', '==', this.storeId).orderBy('name');
    return new Promise((resolve, reject) => {
      query.get().then(snapshot => {
        snapshot.forEach(doc => {
          ccat = doc.data()
          ccat.id = doc.id;
          customCategories.push(ccat)
        });
        resolve(customCategories);
      })
    })
  }

  add(category: CustomCategory) {
    category.storeId = this.storeId;
    return firebase.firestore().collection('customCategories').add(category);
    // return this.categoryCollection.add(Object.assign(category));
  }

  update(id, category: CustomCategory) {
    return this.afs.doc('customCategories/' + id).update(category);
  }

  remove(id) {
    return this.afs.doc('customCategories/' + id).delete();
  }

  updateActive(id, active) {
    return this.afs.doc('customCategories/' + id).update({
      isActive: active,
    });
  }
}
