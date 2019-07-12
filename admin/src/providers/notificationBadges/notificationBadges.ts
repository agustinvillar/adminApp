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

  constructor(public afs: AngularFirestore, public events: Events) {
  }

  // check for notifications by storeId
  init(storeId) {
    this.storeId = storeId;
    this.notiCollection = this.afs.doc<NotificationBadges>('notificationBadges/' + this.storeId);
    this.get().subscribe(res => {
    if(res.orderTa == undefined){
        this.notificationBadges = {
            orders: res.orders,
            bookings: res.bookings,
            tableActivity: res.tableActivity,
            orderTa: 0,
            orderTo: 0,
            orderBook: 0,
        }
        this.update();
    }else{
        if(this.notificationBadges){
            if(res.orderTa != this.notificationBadges.orderTa){
                this.events.publish("orderTaUpdate", res.orderTa);
            }else if(res.orderBook != this.notificationBadges.orderBook){
                this.events.publish("orderBookUpdate", res.orderBook);
            }else if(res.orderTo != this.notificationBadges.orderTo){
                this.events.publish("orderToUpdate", res.orderTo);
            }
        }
    }
      this.notificationBadges = res;
      this.events.publish("updateMyBadges", res);
    });
  }

  get() {
    return this.notiCollection.valueChanges();
  }

  getNotificationBadges(){
      return this.notificationBadges;
  }

  resetOrderTo() {
    this.afs.doc('notificationBadges/' + this.storeId).update({'orderTo': 0});
  }
  resetOrderTa(){
    this.afs.doc('notificationBadges/' + this.storeId).update({'orderTa': 0});
  }
  resetOrderBookings(){
    this.afs.doc('notificationBadges/' + this.storeId).update({'orderBook': 0});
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
