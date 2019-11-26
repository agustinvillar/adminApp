import { Injectable } from '@angular/core';
import { AngularFirestore, AngularFirestoreDocument } from "angularfire2/firestore";
import { NotificationBadges } from '../../models/notificationBadges';
import { Events } from 'ionic-angular';
import * as Enums from '../../app/enums';
import firebase from 'firebase';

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
  defaultNotificationBadges: NotificationBadges = {
    tableActivity: 0,
    orderTa: 0,
    orderTo: 0,
    orderBook: 0,
    bookNew: 0,
    bookConf: 0,
    bookCanc: 0
  }

  constructor(public afs: AngularFirestore, public events: Events) {
  }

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
              } else if(res.orderBook != this.notificationBadges.orderBook) {
                this.events.publish("orderBookUpdate", res.orderBook);
              } else if(res.orderTo != this.notificationBadges.orderTo) {
                this.events.publish("orderToUpdate", res.orderTo);
              } else if(res.bookNew != this.notificationBadges.bookNew) {
                this.events.publish("bookNewUpdate", res.bookNew);
              } else if(res.bookConf != this.notificationBadges.bookConf) {
                this.events.publish("bookConfUpdate", res.bookConf);
              } else if(res.bookCanc != this.notificationBadges.bookCanc) {
                this.events.publish("bookCancUpdate", res.bookCanc);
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

  resetBadge(badge: string) {
    this.notificationBadges[badge]= 0;
    this.update();
  }

  add(){
    return this.afs.collection<NotificationBadges>('notificationBadges')
      .doc(this.storeId).set(this.notificationBadges);
  }

  update(){
   return this.afs.doc('notificationBadges/' + this.storeId).update(this.notificationBadges);
  }

  addNotificationBooking(status: string) {
    switch (status) {
      case Enums.bookingStatus.Creada:
        this.notificationBadges.bookNew++;
        break;
      case Enums.bookingStatus.Aceptada:
        this.notificationBadges.bookConf++;
        break;
      case Enums.bookingStatus.Cancelada: 
      case Enums.bookingStatus.Eliminada: 
      case Enums.bookingStatus.Caducada:
        this.notificationBadges.bookCanc++;
        break;
    }      
    this.update();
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
      batch.commit().catch(err =>z console.error(err));
    })
    console.log('--------- END BATCH UPDATE resetAllStores ------------')
  }

}
