import { Injectable } from '@angular/core';
import { AngularFirestore, AngularFirestoreCollection } from "angularfire2/firestore";
import { Bookings } from "../../models/bookings";
import { BookingsCalendar } from '../../models/bookingsCalendar';
import { Store } from '../../models/store';
import moment from 'moment';
/*
 Generated class for the OrderProvider provider.

 See https://angular.io/guide/dependency-injection for more info on providers
 and Angular DI.
 */
@Injectable()
export class BookingProvider {
  public userId: string;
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

  add(store: Store, bookingDate: any, bookingHour: string, guestQuantity: number, observations: string, userId: string, manualBooking: boolean, userPhone: string, userEmail: string) {
    let now = moment();
    let orders = [];
    let bookingDateFormatted =  moment(bookingDate.dateObj, moment.ISO_8601).format("YYYY-MM-DD HH:mm");
    let createdAt = moment(now.format(), moment.ISO_8601).format("DD-MM-YYYY HH:mm");
        return this.afs.collection<Bookings>('bookings').add({
          bookingDate: bookingDateFormatted,
          bookingHour: bookingHour,
          bookingNumber: this.randomise(10000, 99999),
          guestQuantity: Number(guestQuantity),
          bookingObservations: observations,
          userId: userId,
          bookingState: 'creada',
          createdAt : createdAt,
          store: {
            id: store.id,
            name: store.name,
            city: store.city,
            address: store.address,
            closes: store.closes,
            hasAvailability : store.hasAvailability,
            lat: store.lat,
            long: store.long,
            open: store.open,
            photo: store.photo,
            rating: store.rating,
            updatedAt: store.updatedAt,
            stay: store.stay,
            services: store.services
          },
          orders: orders,
          manualBooking: manualBooking,
          userPhone: userPhone,
          userEmail: userEmail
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
