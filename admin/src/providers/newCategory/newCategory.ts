import { Injectable } from '@angular/core';
import { NewCategory } from "../../models/newCategory";
import { AngularFirestore, AngularFirestoreCollection } from "angularfire2/firestore";
import { Observable } from "rxjs/Observable";
import { DEFAULT_ITEM_THUMB } from "../constants";

/*
  Generated class for the CategoryProvider provider.

  See https://angular.io/guide/dependency-injection for more info on providers
  and Angular DI.
*/
@Injectable()
export class NewCategoryProvider {
  private storeId: string;
  private categoryCollection: AngularFirestoreCollection<NewCategory>;
  categories: Observable<NewCategory>;

  constructor(public afs: AngularFirestore) {
  }

  // get all categories
  all() {
    return this.categoryCollection.snapshotChanges().map(actions => {
      return actions.map(a => {
        const data = a.payload.doc.data() as NewCategory;
        const id = a.payload.doc.id;
        return {id, ...data};
      });
    });
  }

  // add  category
  add(category: NewCategory) {
    return this.categoryCollection.add(category);
  }

  update(id, category: NewCategory) {
    return this.afs.doc('category/' + id).update(category);
  }

  remove(id) {
    return this.afs.doc('category/' + id).delete();
  }

  init(storeId) {
    this.storeId = storeId;
    this.categoryCollection = this.afs.collection<NewCategory>('category', ref => ref);
  }
}
