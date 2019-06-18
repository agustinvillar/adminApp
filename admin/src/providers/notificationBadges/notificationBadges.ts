import { Injectable } from '@angular/core';
import { AngularFirestoreCollection, AngularFirestore, AngularFirestoreDocument } from "angularfire2/firestore";
import { NotificationBadges } from '../../models/notificationBadges';
import { Events } from 'ionic-angular';
import { THIS_EXPR } from '@angular/compiler/src/output/output_ast';
import { Bookings } from '../../models/bookings';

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
  private orderBook: number; 
  private orderTa: number;
  private orderTo: number;

  constructor(public afs: AngularFirestore, public events: Events) {
  }

  // check for notifications by storeId
  init(storeId) {
    this.storeId = storeId;
    this.orderBook = this.orderTa = this.orderTo = 0;
    console.log(this.orderBook); 
    console.log("mi order ta", this.orderTa);
    this.notiCollection = this.afs.doc<NotificationBadges>('notificationBadges/' + this.storeId);
    this.get().subscribe(res => {
      this.notificationBadges = res;
      this.events.publish("updateMyBadges", res);
    });
  }

  getOrderBook(){
    return this.orderBook;
  }
  addOrderbook(){
    this.orderBook++;
  }

  getOrderTa(){
    return this.orderTa;
  }

  addOrderTa(){
    this.orderTa++;
  }

  getOrderTo(){
    return this.orderTo;
  }
  addOrderTo(){
    this.orderTo++;
  }

  get() {
    return this.notiCollection.valueChanges();
  }

  getNotificationBadges(){
      return this.notificationBadges;
  }
  resetOrderTo() {
   this.orderTo = 0;
  }
  resetOrderTa(){
   this.orderTa = 0;
  }
  resetOrderBookings(){
    this.orderBook = 0;
  }
  resetOrders() {
    this.afs.doc('notificationBadges/' + this.storeId).update({'orders': 0});
  }
  resetActivity() {
    this.afs.doc('notificationBadges/' + this.storeId).update({'tableActivity': 0});
  }
  resetBookings() {
    this.afs.doc('notificationBadges/' + this.storeId).update({'bookings': 0});
  }

  update(){
   return this.afs.doc('notificationBadges/' + this.storeId).update(this.notificationBadges);
  }

}
