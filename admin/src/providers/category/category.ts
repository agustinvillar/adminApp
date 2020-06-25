import { Injectable } from '@angular/core';
import { Category } from "../../models/category";
import { AngularFirestore, AngularFirestoreCollection } from "angularfire2/firestore";
import { Observable } from "rxjs/Observable";
import firebase from 'firebase';

/*
  Generated class for the CategoryProvider provider.

  See https://angular.io/guide/dependency-injection for more info on providers
  and Angular DI.
*/
@Injectable()
export class CategoryProvider {
  private storeId: string;
  private categoryCollection: AngularFirestoreCollection<Category>;
  categories: Observable<Category>;

  constructor(public afs: AngularFirestore) {
  }

  // get all categories
  all() {
    return this.categoryCollection.snapshotChanges().map(actions => {
      return actions.map(a => {
        const data = a.payload.doc.data() as Category;
        const id = a.payload.doc.id;
        return { id, ...data };
      });
    });
  }

  // add  category
  add(category: Category) {
    return this.categoryCollection.add(category);
  }

  getAllCategorys() {
    let categories = [];
    let cat;
    const db = firebase.firestore();
    const collection = db.collection('category');
    let query = collection.orderBy('name');
    return new Promise((resolve, reject) => {
      query.get().then(snapshot => {
        snapshot.forEach(doc => {
          cat = doc.data()
          cat.id = doc.id;
          categories.push(cat)
        });
        resolve(categories);
      })
    })
  }

  getCategoryById(catId) {
    let cat;
    let category;
    const db = firebase.firestore();
    const collection = db.collection('category');
    let query = collection.where('id', '==', catId);
    return new Promise((resolve, reject) => {
      query.get().then(snapshot => {
        snapshot.forEach(doc => {
          cat = doc.data()
          cat.id = doc.id
          category = cat
        });
        resolve(category);
      })
    })
  }

  update(id, category: Category) {
    return this.afs.doc('categories/' + id).update(category);
  }

  updateStoreInCategory(id) {
    const documentReference = this.afs.doc<Category>('category/' + id);
    // running the transaction
    return firebase.firestore().runTransaction(t => {
      // returning the transaction function
      return t.get(documentReference.ref)
        .then(doc => {
          const category = doc.data();
          if(!category) throw 'error';
          if (category.storesWithCat == undefined) {
            category.storesWithCat = [];
          } else {
            category.storesWithCat = category.storesWithCat.filter(store => {
              return store != id;
            })
          }
          category.storesWithCat.push(id);
          t.update(documentReference.ref, {
            storesWithCat: category.storesWithCat,
          });
        });
    })
  }

  deleteStoreInCategory(id, storeId) {
    const documentReference = this.afs.doc<Category>('category/' + id);
    // running the transaction
    return firebase.firestore().runTransaction(t => {
      // returning the transaction function
      return t.get(documentReference.ref)
        .then(doc => {
          const cat = doc.data();
          if(!cat) throw 'error'
          cat.storesWithCat = cat.storesWithCat.filter(store => {
            return store != storeId
          })
          t.update(documentReference.ref, {
            storesWithCat: cat.storesWithCat,
          });
        });
    })
  }

  remove(id) {
    return this.afs.doc('categories/' + id).delete();
  }

  init(storeId) {
    this.storeId = storeId;
    this.categoryCollection = this.afs.collection<Category>('categories', ref => ref.where('storeId', '==', storeId));
  }
}
