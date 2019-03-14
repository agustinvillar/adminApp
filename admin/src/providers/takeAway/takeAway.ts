import { Injectable } from '@angular/core';
import { TakeAwayOpening } from "../../models/TakeAwayOpening";
import { AngularFirestore, AngularFirestoreCollection } from "angularfire2/firestore";
import { Observable } from "rxjs/Observable";


@Injectable()
export class TakeAwayProvider {

  private takeAwayOpening: TakeAwayOpening;



  constructor(public afs: AngularFirestore) {

  }
  getTaOpeningFromOrder(taOpeningId){
      return this.afs.doc<TakeAwayOpening>('takeAwayOpenings/' + taOpeningId).valueChanges();
    }

}
