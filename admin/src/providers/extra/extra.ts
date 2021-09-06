import { Injectable } from '@angular/core';
import { AngularFirestore } from "angularfire2/firestore";
import { Extra } from "../../models/extra";

/*
 Generated class for the StoreProvider provider.

 See https://angular.io/guide/dependency-injection for more info on providers
 and Angular DI.
 */
@Injectable()
export class ExtraProvider {

  constructor(public afs: AngularFirestore) {

  }


  all() {
    return this.afs.collection<Extra>('extras/').snapshotChanges().map(actions => {
      return actions.map(a => {
        const data = a.payload.doc.data() as Extra;
        const id = a.payload.doc.id;
        return { id, ...data };
      });
    });
  }




}
