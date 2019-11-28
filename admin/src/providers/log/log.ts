import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { ErrorLog } from '../../models/errorlog';
import { AngularFirestore } from 'angularfire2/firestore';
import firebase from 'firebase';

/*
  Generated class for the LogProvider provider.

  See https://angular.io/guide/dependency-injection for more info on providers
  and Angular DI.
*/
@Injectable()
export class LogProvider {

  constructor(public http: HttpClient, public afs: AngularFirestore) {
  }
  addError(error) {
    return this.afs.collection<ErrorLog>('errorLog').add(error);
   }

  getLastError(){
    let err;
    let error = [];
    const db = firebase.firestore();
    const collection = db.collection('errorLog');
    let query = collection.limit(1).orderBy('date', 'desc');
    return new Promise((resolve,reject) =>{
      query.get().then(snapshot =>{
        snapshot.forEach(doc =>{
          err = doc.data();
          err.id = doc.id;
          error.push(err);
        });
        resolve(error);
      });
    });
  }
}
