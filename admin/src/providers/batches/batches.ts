import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import firebase from 'firebase';
import { AngularFirestore } from 'angularfire2/firestore';
import { CategoryProvider } from '../category/category';

/*
  Generated class for the BatchesProvider provider.

  See https://angular.io/guide/dependency-injection for more info on providers
  and Angular DI.
*/
@Injectable()
export class BatchesProvider {

  constructor(public http: HttpClient, public afs: AngularFirestore, public categoryProvider: CategoryProvider) {

  }

  getAll() {
    let items = [];
    let it;
    const db = firebase.firestore();
    const collection = db.collection('items');
    return new Promise((resolve, reject) => {
      collection.get().then(snapshot => {
        snapshot.forEach(doc => {
          it = doc.data();
          it.id = doc.id;
          items.push(it);
        });
        resolve(items);
      });
    });
  }

  promotionBatch(){
    console.log('--------- START BATCH UPDATE item promotions ------------')
    let batch = this.afs.firestore.batch();
    let docRef;

    this.getAll().then(res => {
      let items: any = res;
      let flag = false;
      let length = 500;
      let item;
      if (items.length <= 500) length = items.length;
      console.log(items.length);
      for (let i = 5000; i < 5403; i++) {
        item = items[i];
        flag = false;
        docRef = this.afs.doc('items/' + item.id).ref;
        if (item.promotions) {
          flag=true;
          item.promotions = null;
          if (flag) {
            batch.update(docRef, {
              promotions: item.promotions
            })
          }
        }
      }
      batch.commit().then(res => {
        console.log('--------- END BATCH UPDATE item promotions ------------')
      });
    });
  }

}
