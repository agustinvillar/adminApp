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


  updateCategorysWithAllStores(){
    console.log('--------- START BATCH UPDATE updateCategorysWithStores ------------')
    firebase.firestore().collection('stores').get().then(resp =>{
      resp.docs.forEach(storeDocRef =>{
       if(storeDocRef.data().categoryStore !== undefined) {
         let categorys = storeDocRef.data().categoryStore;
         for(let category of categorys){
           if(category){
            this.categoryProvider.getCategoryById(category.categoryId).then(cat =>{
              if(cat){
                let cate: any = cat;
                this.categoryProvider.updateStoreInCategory(cate.id, cate, category.storeId);
              }
            });
           }
         }
       }
      });
    });
    console.log('--------- END BATCH UPDATE updateCategorysWithStores ------------')
  }
}
