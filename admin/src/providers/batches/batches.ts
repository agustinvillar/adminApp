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

  promotionBatch(){
    console.log('--------- START BATCH UPDATE ITEM PROMOTIONS ------------');

    console.log('--------- START PROMOTION UPDATE -----------');

    firebase.firestore().collection('items').get().then(resp =>{
      let batch = firebase.firestore().batch();

      resp.docs.forEach(itemsDocRef =>{
        batch.update(itemsDocRef.ref, {'promotions': null});
      });
      batch.commit().catch(err => console.error(err))
    });
    console.log('--------- END PROMOTION UPDATE ------------')

    console.log('--------- END BATCH UPDATE ITEM PROMOTIONS ------------')
  }

}
