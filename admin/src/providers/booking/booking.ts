import { Injectable } from '@angular/core';
import { AngularFirestore, AngularFirestoreCollection } from "angularfire2/firestore";
import { Bookings } from "../../models/bookings";
import { BookingsCalendar } from '../../models/bookingsCalendar';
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
  this.bookingCollection = this.afs.collection<Bookings>('bookings',
    ref => ref.where('store.id', '==', this.storeId).orderBy('bookingDate', 'desc'));
    console.log(this.bookingCollection);
  }

  randomise(min, max) {
        return Math.floor(Math.random() * (max - min)) + min;
    }

  cancelBooking(bookingId) {
    return this.afs.doc('bookings/' + bookingId).update({'bookingState': 'cancelada'});
  }

  getBookingCalendarForDay(storeId,day,month,customerNumber){
    return this.afs.collection<BookingsCalendar>('bookingsCalendar',
    ref => ref.where('storeId', '==', storeId).where('day', '==', day).where('month', '==', month).where('guestQty', '==', customerNumber)).snapshotChanges().map(actions => {
      return actions.map(a =>  {
        const data = a.payload.doc.data() as BookingsCalendar;
        const id = a.payload.doc.id;
        return {id, ...data};
      });
    });
  }

  getBookingsForDay(date){
    return this.afs.collection<Bookings>('bookings',
    ref => ref.where('store.id', '==', this.storeId).where('bookingDate', '==', JSON.parse(JSON.stringify(date))))
      .snapshotChanges().map(actions => {
      return actions.map(a =>  {
        const data = a.payload.doc.data() as Bookings;
        const id = a.payload.doc.id;
        return {id, ...data};
      });
    });
  }

  confirmBooking(bookingId) {
    return this.afs.doc('bookings/' + bookingId).update({'bookingState': 'aceptada'});
  }

//TODO:: Esto no puede ser asi... tiene que ser un estado "eliminada", que filtre por eso... se ve luego
deleteBooking(bookingId) {
    return this.afs.doc('bookings/' + bookingId).update({
      bookingState:"eliminada"
    });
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
