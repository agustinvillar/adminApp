import { Injectable } from '@angular/core';
import { AngularFirestore, AngularFirestoreCollection } from "angularfire2/firestore";
import { Bookings } from "../../models/bookings";
import { Store } from '../../models/store';
import moment from 'moment';

/*
 Generated class for the OrderProvider provider.

 See https://angular.io/guide/dependency-injection for more info on providers
 and Angular DI.
 */
@Injectable()
export class BookingProvider {
  private userId: string;
  private bookingCollection: AngularFirestoreCollection<Bookings>;
  private storeId: string;

  constructor(public afs: AngularFirestore) {

  }

  // find orders by userId, sort by created time
  init(storeId) {
  this.storeId = storeId;
  // default order by latest
  this.bookingCollection = this.afs.collection<Bookings>('bookings',
    ref => ref.where('store.id', '==', this.storeId).orderBy('bookingDate', 'desc'));
    console.log(this.bookingCollection);
  }

  randomise(min, max) {
        return Math.floor(Math.random() * (max - min)) + min;
    }

  // mark order as reviewed
  cancelBooking(bookingId) {
    return this.afs.doc('bookings/' + bookingId).update({'bookingState': 'cancelada'});
  }

  getBookingsForDay(date){
    let dateParsed = JSON.parse(JSON.stringify(date));
    return this.afs.collection<Bookings>('bookings',
    ref => ref.where('store.id', '==', this.storeId).where('bookingDate', '==', dateParsed)).snapshotChanges().map(actions => {
      return actions.map(a =>  {
        const data = a.payload.doc.data() as Bookings;
        const id = a.payload.doc.id;
        return {id, ...data};
      });
    });
  }

  // mark order as reviewed
  confirmBooking(bookingId) {
    return this.afs.doc('bookings/' + bookingId).update({'bookingState': 'aceptada'});
  }

//TODO:: Esto no puede ser asi... tiene que ser un estado "eliminada", que filtre por eso... se ve luego
  deleteBooking(bookingId) {
    return this.afs.doc('bookings/' + bookingId).delete();
  }

  setBookingTable(bookingId, tableId) {
    return this.afs.doc('bookings/' + bookingId).update({'table': tableId});
  }

  all() {
    return this.bookingCollection.snapshotChanges().map(actions => {
      return actions.map(a =>  {
        const data = a.payload.doc.data() as Bookings;
        const id = a.payload.doc.id;
        return {id, ...data};
      });
    });
  }

}
