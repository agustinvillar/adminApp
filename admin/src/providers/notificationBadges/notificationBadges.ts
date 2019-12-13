import { Injectable } from '@angular/core';
import { AngularFirestore, AngularFirestoreDocument } from "angularfire2/firestore";
import { NotificationBadges } from '../../models/notificationBadges';
import { SoundsProvider } from '../sounds/sounds';
import firebase from 'firebase';
import { BehaviorSubject } from 'rxjs';

/*
 Generated class for the NotificationProvider provider.

 See https://angular.io/guide/dependency-injection for more info on providers
 and Angular DI.
 */
@Injectable()
export class NotificationBadgesProvider {
  private notiCollection: AngularFirestoreDocument<NotificationBadges>;
  private storeId: string;
  private notificationBadges: NotificationBadges;
  public badgesSubject: BehaviorSubject<NotificationBadges>;
  private firstLoad: boolean = true;
  defaultNotificationBadges: NotificationBadges = {
    tableActivity: 0,
    orderTa: 0,
    orderTo: 0,
    orderBook: 0,
    bookConf: 0,
    bookCanc: 0
  }

  constructor(public afs: AngularFirestore, private soundsProvider: SoundsProvider) {
  }

  init(storeId) {      
    this.storeId = storeId;
    this.notiCollection = this.afs.doc<NotificationBadges>('notificationBadges/' + this.storeId);
    this.badgesSubject = new BehaviorSubject<NotificationBadges>(this.defaultNotificationBadges);
    this.get().subscribe(res => {
      if(res == undefined){
        this.notificationBadges = this.defaultNotificationBadges;
        this.initStoreBadges();
      } else {          
        this.playSoundNotifications(res);
        this.notificationBadges = res;
      }
      this.badgesSubject.next(this.notificationBadges);
    });
  }

  get() {
    return this.notiCollection.valueChanges();
  }

  resetBadge(badge: string) {
    if (this.notificationBadges[badge] != 0) {
      this.notificationBadges[badge]= 0;
      this.update();
    }
  }

  initStoreBadges(){
    return this.afs.collection<NotificationBadges>('notificationBadges')
      .doc(this.storeId).set(this.defaultNotificationBadges);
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
    if (!this.notificationBadges["lastShiftLogin"] || this.notificationBadges["lastShiftLogin"] != currentShiftLogin) {
      this.notificationBadges["orderBook"] = +currentShiftBadges.bookings;
      this.notificationBadges["orderTo"] = +currentShiftBadges.tables;
      this.notificationBadges["orderTa"] = +currentShiftBadges.takeAway;
      this.notificationBadges["lastShiftLogin"] = currentShiftLogin;
      return this.update();
    }
    return Promise.resolve();
  }

  playSoundNotifications(newBadges: NotificationBadges) {    
    if (this.notificationBadges && this.soundsProvider.getOnOff() && !this.firstLoad) {            
      if(newBadges.orderTa != this.notificationBadges.orderTa) {
        this.soundsProvider.playTaSound();
      } else if(newBadges.orderBook != this.notificationBadges.orderBook) {
        this.soundsProvider.playBookSound();
      } else if(newBadges.orderTo != this.notificationBadges.orderTo) {
        this.soundsProvider.playTableSound();
      } else if(newBadges.bookConf != this.notificationBadges.bookConf) {
        this.soundsProvider.playBookSound();
      } else if(newBadges.bookCanc != this.notificationBadges.bookCanc) {
        this.soundsProvider.playBookSound();
      } else if(newBadges.tableActivity != this.notificationBadges.tableActivity) {
        this.soundsProvider.playTableSound();
      }
    }
    this.firstLoad = false;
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
