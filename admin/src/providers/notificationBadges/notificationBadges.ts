import { Injectable } from '@angular/core';
import { AngularFirestoreCollection, AngularFirestore } from "angularfire2/firestore";
import { NotificationBadges } from "../../models/notificationBadges";

/*
 Generated class for the NotificationProvider provider.

 See https://angular.io/guide/dependency-injection for more info on providers
 and Angular DI.
 */
@Injectable()
export class NotificationBadgesProvider {
  private noti: NotificationBadges;
  private storeId: string;

  constructor(public afs: AngularFirestore) {
  }
  init(storeId) {
    this.storeId = storeId;
  }

  // check for notifications by storeId
  getCurrent(){
    return this.afs.doc<NotificationBadges>('notificationBadges/' + this.storeId).valueChanges();
  }
  createNew(){
    this.afs.collection<NotificationBadges>('notificationBadges/').doc(this.storeId).set({
      orders:0,
      tableActivity:0,
      bookings:0
    }, { merge: true });
  }


  removeOrders() {
    this.afs.doc('notificationBadges/' + this.storeId).update({'orders': 0});
  }
  removeActivity() {
    this.afs.doc('notificationBadges/' + this.storeId).update({'tableActivity': 0});
  }
  removeBookings() {
    this.afs.doc('notificationBadges/' + this.storeId).update({'bookings': 0});
  }
}
