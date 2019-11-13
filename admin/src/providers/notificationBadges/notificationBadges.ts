import { Injectable } from '@angular/core';
import { AngularFirestore, AngularFirestoreDocument } from "angularfire2/firestore";
import { NotificationBadges } from '../../models/notificationBadges';
import { Events } from 'ionic-angular';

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

  constructor(public afs: AngularFirestore, public events: Events) {
  }

  // check for notifications by storeId
  init(storeId) {
    this.storeId = storeId;
    this.notiCollection = this.afs.doc<NotificationBadges>('notificationBadges/' + this.storeId);
    this.get().subscribe(res => {
      if(res == undefined){
          this.notificationBadges = {
              tableActivity: 0,
              orderTa: 0,
              orderTo: 0,
              orderBook: 0,
              bookNew: 0,
              bookConf: 0,
              bookCanc: 0,
          }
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
      case 'aceptada':
        this.notificationBadges.bookConf++;
        break;
      case 'creada':
        break;
    }      
    this.update();
  }

}
