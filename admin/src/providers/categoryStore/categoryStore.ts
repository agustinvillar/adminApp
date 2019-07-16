import { Injectable } from '@angular/core';
import { CategoryStore } from "../../models/categoryStore";
import { ItemProvider } from "../../providers/item/item";
import { Item } from "../../models/item";
import { AngularFirestore, AngularFirestoreCollection } from "angularfire2/firestore";
import { Observable } from "rxjs/Observable";
import { DEFAULT_ITEM_THUMB } from "../constants";

/*
  Generated class for the CategoryProvider provider.

  See https://angular.io/guide/dependency-injection for more info on providers
  and Angular DI.
*/
@Injectable()
export class CategoryStoreProvider {
  public newCategoryIdCreated : string;
  private storeId: string;
  private categoryId: string;
  private categoryCollection: AngularFirestoreCollection<CategoryStore>;
  categories: Observable<CategoryStore>;
  public defaultCat: CategoryStore = {
    storeId: '',
    categoryId: '',
    name: '',
    thumbnail: DEFAULT_ITEM_THUMB,
    itemCount:0,
    promotions: []
  };

  constructor(public afs: AngularFirestore, public itemProvider: ItemProvider) {
  }

  // get all categories
  all() {
    return this.categoryCollection.snapshotChanges().map(actions => {
      return actions.map(a => {
        const data = a.payload.doc.data() as CategoryStore;
        const id = a.payload.doc.id;
        return {id, ...data};
      });
    });
  }

  // addItem(category: CategoryStore, item: Item){
  //   let isCategory = false;
  //   this.categoryCollection = this.afs.collection('categoryStore', ref => ref
  //   .where('storeId', '==', this.storeId)
  //   .where('name', '==', category.name));
  //   this.categories = this.all();
  //   this.categories.subscribe(snapshot => {
  //     if (snapshot.length > 0){
  //       if (snapshot[0].id != undefined){
  //         item.categoryId = snapshot[0].id;
  //         this.itemProvider.add(item);
  //       }
  //     }
  //     else{
  //       category.storeId = this.storeId;
  //       let categoryIdPrivided = "";
  //           return this.categoryCollection.add(category);
  //     }
  //   });
  // }

  update(id, category: CategoryStore) {
    return this.afs.doc('categoryStore/' + id).update(category);
  }

  remove(id) {
    return this.afs.doc('categoryStore/' + id).delete();
  }

  init(storeId) {
    this.storeId = storeId;
    this.categoryCollection = this.afs.collection<CategoryStore>('categoryStore', ref => ref.where('storeId', '==', storeId));
  }

  getCategoryStoreByName(categoryStoreName: string)  {
    let catCollection = this.afs.collection<CategoryStore>('categoryStore', ref => ref.where('name', '==', categoryStoreName));
    return catCollection.snapshotChanges().map(actions => {
      return actions.map(a => {
        const data = a.payload.doc.data() as CategoryStore;
        const id = a.payload.doc.id;
        return {id, ...data};
      });
    });
  }
}
