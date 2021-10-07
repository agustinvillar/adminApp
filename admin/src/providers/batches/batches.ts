import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { AngularFirestore } from 'angularfire2/firestore';
import firebase from 'firebase';
import { SoundNotification } from '../../models/soundNotification';
import { CategoryProvider } from '../category/category';

const BATCH_SIZE = 100;
@Injectable()
export class BatchesProvider {
  constructor(
    public http: HttpClient,
    public afs: AngularFirestore,
    public categoryProvider: CategoryProvider
  ) {}

  getAll() {
    let items = [];
    let it;
    const db = firebase.firestore();
    const collection = db.collection('items');
    return new Promise((resolve, reject) => {
      collection.get().then((snapshot) => {
        snapshot.forEach((doc) => {
          it = doc.data();
          it.id = doc.id;
          items.push(it);
        });
        resolve(items);
      });
    });
  }

  promotionBatch() {
    console.log('--------- START BATCH UPDATE item promotions ------------');
    let batch = this.afs.firestore.batch();
    let docRef;

    this.getAll().then((res) => {
      let items: any = res;
      let flag = false;
      let length = BATCH_SIZE;
      let item;
      if (items.length <= BATCH_SIZE) length = items.length;
      console.log(items.length);
      for (let i = 5000; i < 5403; i++) {
        item = items[i];
        flag = false;
        docRef = this.afs.doc('items/' + item.id).ref;
        if (item.promotions) {
          flag = true;
          item.promotions = null;
          if (flag) {
            batch.update(docRef, {
              promotions: item.promotions,
            });
          }
        }
      }
      batch.commit().then(() => {
        console.log('--------- END BATCH UPDATE item promotions ------------');
      });
    });
  }

  async deleteSoundNotifications(
    storeId: string,
    soundNotificationCollection: SoundNotification[]
  ) {
    let endIndex = BATCH_SIZE;
    while (endIndex < soundNotificationCollection.length + BATCH_SIZE) {
      const batch = this.afs.firestore.batch();

      for (let index = 0; index < endIndex - 1; index++) {
        if (index >= soundNotificationCollection.length) break;

        const notification = soundNotificationCollection[index];
        batch.delete(
          this.afs.doc(
            `soundNotifications/${storeId}/storeNotifications/${notification.id}`
          ).ref
        );
      }

      try {
        await batch.commit();
        endIndex += BATCH_SIZE;
      } catch (e) {
        console.log(
          'BATCH ERROR: deleteSoundNotifications',
          e,
          JSON.stringify(e)
        );
        return;
      }
    }
  }
}
