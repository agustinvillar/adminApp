import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Services } from '../../models/services';
import { AngularFirestore } from 'angularfire2/firestore';

/*
  Generated class for the ServicesProvider provider.

  See https://angular.io/guide/dependency-injection for more info on providers
  and Angular DI.
*/
@Injectable()
export class ServicesProvider {

  constructor(public afs: AngularFirestore) {

  }


  all() {
    return this.afs.collection<Services>('/services').snapshotChanges().map(actions =>{
      return actions.map(a =>{
        const data = a.payload.doc.data() as Services;
        const id = a.payload.doc.id;
        return {id, ...data};
      })
    })
  }
}
