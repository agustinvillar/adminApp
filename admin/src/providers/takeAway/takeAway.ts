import { Injectable } from '@angular/core';
import { AngularFirestore} from "angularfire2/firestore";
import { StoreProvider } from "../store/store";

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
