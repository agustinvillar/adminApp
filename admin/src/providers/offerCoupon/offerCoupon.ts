import { Injectable } from '@angular/core';
import { AngularFirestore, AngularFirestoreCollection } from "angularfire2/firestore";
import { OfferCupon } from "../../models/offerCupon";

@Injectable()
export class OfferCouponProvider {
  private offerCuponsCollection: AngularFirestoreCollection<OfferCupon>;

  constructor(public afs: AngularFirestore) {}

  init(storeId: string) {
    this.offerCuponsCollection = this.afs.collection<OfferCupon>(
      'offerCupons', 
      ref => ref.where('storeId', '==', storeId)
    );
  }

  all() {
    return this.offerCuponsCollection.snapshotChanges().map(actions => {
      return actions.map(a => {
        const data = a.payload.doc.data() as OfferCupon;
        const id = a.payload.doc.id;
        return {id, ...data};
      });
    });
  }
}
