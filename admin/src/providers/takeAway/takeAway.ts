import { Injectable } from '@angular/core';
import { AngularFirestore, AngularFirestoreCollection } from "angularfire2/firestore";
import { TakeAwayOpening } from "../../models/takeAwayOpening";
import { Table } from "../../models/table";
import { Store } from '../../models/store';
import { StoreProvider } from "../store/store";
import { Observable } from "rxjs/Observable";
import moment from 'moment';

@Injectable()
export class TakeAwayOpeningProvider {


  constructor(public afs: AngularFirestore,public storeProvider: StoreProvider) {

  }

  async getTotalToPay(takeAwayId: string){
    let takeAwayExtraDocRef = await this.afs.collection('takeAwayOpenings').doc(takeAwayId).ref.get();
    return takeAwayExtraDocRef.get("totalToPay");
  }

  async getExtras(takeAwayId: string){
    let takeAwayExtraDocRef = await this.afs.collection('takeAwayOpenings').doc(takeAwayId).ref.get();
        return takeAwayExtraDocRef.get("extras");
  }


 

}
