import { Injectable } from '@angular/core';
import { AngularFirestore, AngularFirestoreDocument } from "angularfire2/firestore";
import { NotificationBadges } from '../../models/notificationBadges';
import { Events } from 'ionic-angular';
import firebase from 'firebase';
import { SoundsProvider } from '../sounds/sounds';
import { BehaviorSubject } from 'rxjs';

@Injectable()
export class NotificationBadgesProvider {
  public notificationsBadgesSubject: BehaviorSubject<number> = new BehaviorSubject<number>(0);
  private notiCollection: AngularFirestoreDocument<NotificationBadges>;
  private storeId: string;
  private notificationBadges: NotificationBadges;
  defaultNotificationBadges: NotificationBadges = {
    tableActivity: 0,
    orderTa: 0,
    orderTo: 0,
    orderBook: 0,
    bookConf: 0,
    bookCanc: 0,
    bookAsist: 0
  }
  allBadges: number;

  constructor(
    public afs: AngularFirestore, public events: Events, public soundsProvider:SoundsProvider
  ) { }

  // check for notifications by storeId
  init(storeId) {
    this.storeId = storeId;
    this.notiCollection = this.afs.doc<NotificationBadges>('notificationBadges/' + this.storeId);
    this.get().subscribe(res => {
      if(res == undefined){
          this.notificationBadges = this.defaultNotificationBadges;
          this.add();
      } else {
          if (this.notificationBadges) {
              if(res.orderTa != this.notificationBadges.orderTa) {
                this.events.publish("orderTaUpdate", res.orderTa);
                this.soundsProvider.playTaSound();
              } else if(res.orderBook != this.notificationBadges.orderBook) {
                this.events.publish("orderBookUpdate", res.orderBook);
              } else if(res.orderTo != this.notificationBadges.orderTo) {
                this.events.publish("orderToUpdate", res.orderTo);
              } else if(res.bookConf != this.notificationBadges.bookConf) {
                this.events.publish("bookConfUpdate", res.bookConf);
              } else if(res.bookCanc != this.notificationBadges.bookCanc) {
                this.events.publish("bookCancUpdate", res.bookCanc);
              } else if(res.bookAsist != this.notificationBadges.bookAsist){
                this.events.publish("bookAsistUpdate", res.bookAsist);
              }
                
          }
          this.notificationBadges = res;
      }
      this.events.publish("updateMyBadges", res);
    });
  }

  get() {
    return this.notiCollection.valueChanges();
  }

  getNotificationBadges(){
    return this.notificationBadges;
  }

  getAllBadges() {
    return this.notificationsBadgesSubject;
  }
  setAllBadges(allbadges: number) {
    this.notificationsBadgesSubject.next(allbadges);
  }

  async resetBadge(badge: string) {
    if (this.notificationBadges[badge] != 0) {
      this.notificationBadges[badge]= 0;
      await this.update();
    }
    this.events.publish("updateMyBadges", this.notificationBadges);
  }

  add(){
    return this.afs.collection<NotificationBadges>('notificationBadges')
      .doc(this.storeId).set(this.notificationBadges);
  }

  update(){  
    return firebase.firestore().runTransaction(t => {
      return t.get(this.notiCollection.ref)
        .then(doc => {
          t.update(this.notiCollection.ref, this.notificationBadges);
        })
    })
  }

  initShiftNotifications(currentShiftBadges, currentShiftLogin: String){
    if(this.notificationBadges){
      if (!this.notificationBadges["lastShiftLogin"] || this.notificationBadges["lastShiftLogin"] != currentShiftLogin) {
        this.notificationBadges["orderBook"] = +currentShiftBadges.bookings;
        this.notificationBadges["orderTo"] = +currentShiftBadges.tables;
        this.notificationBadges["orderTa"] = +currentShiftBadges.takeAway;
        this.notificationBadges["lastShiftLogin"] = currentShiftLogin;
        return this.update();
      }
    }
    return Promise.resolve();
  }

   /* 
  SCRIPT - UPDATE / INSERT notificationBadges default
  */
  resetAllStores() {
    console.log('--------- START BATCH UPDATE resetAllStores ------------')
    firebase.firestore().collection('stores').get().then(resp => {
      let batch = this.afs.firestore.batch();
      
      resp.docs.forEach(userDocRef => {
        if (userDocRef.data().id !== undefined && userDocRef.data().name !== undefined) {
          batch.set(
            this.afs.collection('notificationBadges').doc(userDocRef.data().id).ref,
            this.defaultNotificationBadges
          );
        }
      })
      batch.commit().catch(err => console.error(err));
    })
    console.log('--------- END BATCH UPDATE resetAllStores ------------')
  }

}
