import { Injectable } from '@angular/core';
import { AngularFirestore, AngularFirestoreCollection } from "angularfire2/firestore";
import { Bookings } from "../../models/bookings";
import { BookingsCalendar } from '../../models/bookingsCalendar';
import { Store } from '../../models/store';
import { BookingIntervals } from '../../models/bookingIntervals';
import moment from 'moment';
import { Events } from 'ionic-angular';
import firebase from 'firebase';
import { ClosedDay } from '../../models/closedDay';
import { TakeAwayOpening } from '../../models/takeAwayOpening';
import { querystring } from '@firebase/util';
import { SoundsProvider } from '../sounds/sounds';
import { Table } from '../../models/table';
import { GeneralProvider } from '../API/general/general';
import Recta from 'recta';
import { Customer } from '../../models/customer';
import { NotificationBadgesProvider } from '../notificationBadges/notificationBadges';
import * as Enums from '../../app/enums';

/*
 Generated class for the OrderProvider provider.

 See https://angular.io/guide/dependency-injection for more info on providers
 and Angular DI.
 */
@Injectable()
export class BookingProvider {
  public userId: string;
  private bookings: Array<Bookings>;
  private bookingCollection: AngularFirestoreCollection<Bookings>;
  private storeId: string;
  private customer: any;
  private firstArrayLenght: number;
  private intervals: Array<BookingIntervals>;
  private timeFitsSplit: boolean;
  private missing: number;
  private tableArrays: number[];
  private openDays: Array<any>;
  private store: Store;
  private tableBook: Table;

  constructor(public afs: AngularFirestore, public events: Events, public soundsProvider: SoundsProvider,
    public generalProvider: GeneralProvider, public notificationBadgesProvider: NotificationBadgesProvider) {
  }

  // find orders by userId, sort by created time
  init(storeId) {
    this.storeId = storeId;
    this.bookingCollection = this.afs.collection<Bookings>('bookings',
      ref => ref.where('store.id', '==', this.storeId).orderBy('bookingDate', 'desc'));
    this.getAllBookingsOnce().then(books => {
      let boo: any = books;
      this.bookings = boo;
    });
    this.getLastUpdated().subscribe(newBook => {
      if (newBook && newBook.length > 0) {
        let book = newBook[0];
        this.getCustomerByIdFromBooking(book.userId).subscribe(cus =>{
          this.customer = cus;
        });
        this.get(book.store.id).subscribe(store =>{
          this.store = store;
        });
        if(book.printed == undefined || book.printed == false){
          if(this.store){
            if(this.store.allowPrinting){
              this.printBookings(book);
              this.update(book.id, true);
            }
          }
        }
        if (this.bookings) {
          this.bookings = this.bookings.filter((boo) => {
            return boo.id != book.id;
          });
        } else {
          this.bookings = [];
        }
        this.bookings.push(book);

        if (this.soundsProvider.getOnOff()) {
          this.soundsProvider.playBookSound();
        }
        this.events.publish('foundNewBook', this.bookings);
      }
    });
  }

  getAllBooks() {
    return this.bookings;
  }

  getLastUpdated() {
    return this.afs.collection<Bookings>('bookings',
      ref => ref.where('store.id', '==', this.storeId).orderBy("updatedAt", "desc").limit(1)).snapshotChanges().map(actions => {
        return actions.map(a => {
          const data = a.payload.doc.data() as Bookings;
          const id = a.payload.doc.id;
          return { id, ...data };
        });
      });
  }

  getAllBookingsOnce() {
    let book;
    let books = [];
    const db = firebase.firestore();
    const collection = db.collection('bookings');
    let query = collection.where('store.id', '==', this.storeId).orderBy('bookingDate', 'desc')
    return new Promise((resolve, reject) => {
      query.get().then(snapshot => {
        snapshot.forEach(doc => {
          book = doc.data();
          book.id = doc.id;
          books.push(book);
        });
        resolve(books);
      });
    });
  }

  randomise(min, max) {
    return Math.floor(Math.random() * (max - min)) + min;
  }

  cancelBooking(bookingId) {
    return this.generalProvider.getServerIncremental().then(time => {
      return this.afs.doc('bookings/' + bookingId).update({
        bookingState: Enums.bookingStatus.Cancelada,
        updatedAt: time,
      });
    })

  }

  getBookingCalendarForDay(storeId, day, month, customerNumber) {
    return this.afs.collection<BookingsCalendar>('bookingsCalendar',
      ref => ref.where('storeId', '==', storeId).where('day', '==', day).where('month', '==', month).where('guestQty', '==', customerNumber)).snapshotChanges().map(actions => {
        return actions.map(a => {
          const data = a.payload.doc.data() as BookingsCalendar;
          const id = a.payload.doc.id;
          return { id, ...data };
        });
      });
  }

  getCustomerByIdFromBooking(id){
    return this.afs.doc<Customer>('customers/' + id).valueChanges();
  }

  add(store: Store, bookingDate: any, bookingHour: string, guestQuantity: number, observations: string,
    manualBooking: boolean, userPhone: string, userEmail: string, userName: string) {
      let now = moment(moment(), 'YYYY-MM-DD HH:mm');
      let orders = [];
      let bookingDateFormatted = moment(bookingDate.dateObj, "YYYY-MM-DD").format("YYYY-MM-DD");
      let bookingDateHour = moment(bookingDateFormatted + " " + bookingHour, "YYYY-MM-DD HH:mm").format("YYYY-MM-DD HH:mm");
      let status = Enums.bookingStatus.Creada;
      this.tableBook = null;
      return new Promise<any>((resolve, reject) => {
        status = Enums.bookingStatus.Aceptada;
        try {
          this.occuppyTableTransaction(bookingDateHour, guestQuantity, store).then(res => {
            if (this.tableBook) {
              resolve(this.addBook(store, bookingDate, bookingHour, guestQuantity, observations, status, manualBooking, userPhone, userEmail, userName));
            }
          });
        } catch (err) {
          reject(err);
        }
      });
  }

  freeTableTransaction(date, tableNum, store: Store) {
    const documentReference = this.afs.doc<Store>('stores/' + store.id);
    // running the transaction
    return firebase.firestore().runTransaction(t => {
      return t.get(documentReference.ref)
        .then(doc => {
          let store = doc.data();
          store.tables[tableNum - 1].bookingDates = store.tables[tableNum - 1].bookingDates.filter(d => d != date);
          return this.generalProvider.getServerIncremental().then(time => {
            t.update(documentReference.ref, {
              updatedAt: time,
              tables: store.tables,
            });
          });
        });
    });
  }

  occuppyTableTransaction(date, guestQuantity, store: Store) {
    const documentReference = this.afs.doc<Store>('stores/' + store.id);
    // running the transaction
    return firebase.firestore().runTransaction(t => {
      return t.get(documentReference.ref)
        .then(doc => {
          let store = doc.data();
          let table: any = this.bookTableForDate(date, guestQuantity, guestQuantity, store);
          if (table) {
            this.tableBook = table;
            store.tables[table.numberId - 1] = table;
            return this.generalProvider.getServerIncremental().then(time => {
              t.update(documentReference.ref, {
                updatedAt: time,
                tables: store.tables,
              });
            });
          } else {
            console.log("tables already booked for: " + date);
            throw "tables already booked for: " + date;
          }
        });
    });
  }
  bookTableForDate(date, guestQuantity, quantity, store) {
    let flag;
    let diff;
    let dateBook;
    let dateTable;
    for (let table of store.tables) {
      flag = true;
      if (table.capacity == quantity) {
        if (table.bookingDates && table.bookingDates.length > 0) {
          dateBook = moment(date);
          for (let time of table.bookingDates) {
            dateTable = moment(time);
            diff = Math.abs(dateTable.diff(dateBook, 'minutes', true));
            if (diff < store.stay) {
              flag = false;
            }
          }
        } else {
          table.bookingDates = [];
        }
        if (flag) {
          table.bookingDates.push(date);
          return table;
        }
      }
    }
    if (quantity <= guestQuantity + 2) {
      return this.bookTableForDate(date, guestQuantity, quantity + 1, store);
    } else {
      return false;
    }
  }
  get(id: string) {
    return this.afs.doc<Store>('stores/' + id).valueChanges();
  }
  addBook(store: Store, bookingDate: any, bookingHour: string, guestQuantity: number, observations: string, status: string
    , manualBooking: boolean, userPhone: string, userEmail: string, userName: string) {
    let orders = [];
    let bookingDateFormatted = moment(bookingDate.dateObj, "YYYY-MM-DD").format("YYYY-MM-DD");
    let bookingDateHour = moment(bookingDateFormatted + " " + bookingHour, "YYYY-MM-DD HH:mm").format("YYYY-MM-DD HH:mm");
    let createdAt = moment(moment().format(), moment.ISO_8601).format("DD-MM-YYYY HH:mm");
    return this.generalProvider.getServerIncremental().then(time => {
      return this.afs.collection<Bookings>('bookings').add({
        userId: "",
        bookingDate: bookingDateHour,
        bookingHour: bookingHour,
        bookingNumber: this.randomise(10000, 99999),
        guestQuantity: Number(guestQuantity),
        bookingObservations: observations,
        bookingState: status,
        updatedAt: time,
        createdAt: time,
        tableNumber: this.tableBook.numberId,
        tableCapacity: this.tableBook.capacity,
        store: {
          id: store.id,
          name: store.name,
          city: store.city,
          address: store.address,
          closes: store.closes,
          hasAvailability: store.hasAvailability,
          lat: store.lat,
          long: store.long,
          open: store.open,
          photo: store.photo,
          rating: store.rating
        },
        orders: orders,
        manualBooking: manualBooking,
        userPhone: userPhone,
        userEmail: userEmail,
        userName: userName
      });
    });
  }

  getBookingsForDay(date) {
    return this.afs.collection<Bookings>('bookings',
      ref => ref.where('store.id', '==', this.storeId).where('bookingDate', '==', JSON.parse(JSON.stringify(date))))
      .snapshotChanges().map(actions => {
        return actions.map(a => {
          const data = a.payload.doc.data() as Bookings;
          const id = a.payload.doc.id;
          return { id, ...data };
        });
      });
  }

  getTakeAwaysForDay(date){
    return this.afs.collection<TakeAwayOpening>('takeAwayOpenings',
    ref => ref.where('store.id', '==', this.storeId).where('createdAt', '==', JSON.parse(JSON.stringify(date))))
    .snapshotChanges().map(actions =>{
      return actions.map(a =>{
        const data = a.payload.doc.data() as TakeAwayOpening;
        const id = a.payload.doc.id;
        return {id, ...data};
      });
    });
  }
  confirmBooking(bookingId, tableId, time) {
  
      return this.afs.doc('bookings/' + bookingId).update({
        bookingState: Enums.bookingStatus.Aceptada,
        tableNumber: Number(tableId),
        updatedAt: time,
      });
  }

  //TODO:: Esto no puede ser asi... tiene que ser un estado "eliminada", que filtre por eso... se ve luego
  deleteBooking(bookingId) {
    return this.afs.doc('bookings/' + bookingId).update({
      bookingState: "eliminada"
    });
  }

  all() {
    return this.bookingCollection.snapshotChanges().map(actions => {
      return actions.map(a => {
        const data = a.payload.doc.data() as Bookings;
        const id = a.payload.doc.id;
        return { id, ...data };
      });
    });
  }

  calculateIntervals(store) {
    this.intervals = new Array<BookingIntervals>();
    if (store.open24Hours) {
      return this.generateIntervalArray("00:00", "23:59", 15);
    } else {
      var endTime = moment(store.closes, "HH:mm");
      var maxTime = endTime.subtract(store.openTableMargin, 'minutes');
      this.generateIntervalArray(store.open, maxTime.format("HH:mm"), 15);
      this.firstArrayLenght = this.intervals.length;
      if (store.secondShift) {
        endTime = moment(store.secondCloses, "HH:mm");
        maxTime = endTime.subtract(store.openTableMargin, 'minutes');
        this.generateIntervalArray(store.secondOpen, store.secondCloses, 15);
      }
    }
    return this.intervals;
  }

  generateIntervalArray(startTime: string, endTime: string, intervalLengthMinutes: number) {
    let startSt = startTime.split(":");
    let start = Number(startSt[0]);
    let endSt = endTime.split(":");
    let end = Number(endSt[0]);

    let dateStartTime = moment(startTime, "HH:mm");
    let dateEndTime = moment(endTime, "HH:mm");
    let currentTime = dateStartTime;

    if (end < start) {
      dateEndTime.add(1, 'day');
    }
    this.intervals.push({
      time: currentTime.format("HH:mm"),
    });
    while (dateEndTime.diff(currentTime, 'minutes', true) > intervalLengthMinutes) {
      let nextTime = currentTime.add(intervalLengthMinutes, "minutes");
      this.intervals.push({
        time: currentTime.format("HH:mm"),
      });
      currentTime = nextTime;
    }
    return this.intervals;
  }

  getIntervalsToUpdate(store, time, cal, updateOrCancel, full) {
    this.calculateIntervals(store);
    if (!store.stay || store.stay <= 0) {
      store.stay = 30;
    }
    let posStart = Math.ceil(this.evaluateIntervalCaseReturnPos(store, time));
    let amountOfIntervals;
    if (!full) {
      amountOfIntervals = (store.stay / 15);
    } else {
      amountOfIntervals = full;
      posStart = 0;
    }
    let posEnd = Math.ceil(posStart + amountOfIntervals);
    if (posEnd > cal.intervals.length) {
      posEnd = cal.intervals.length;
    }
    //If the intervals are split by a day, notify that the next day has to be updated too

    if ((this.firstArrayLenght && (posEnd < this.firstArrayLenght || posStart > this.firstArrayLenght)) || !this.firstArrayLenght) {
      for (let i = posStart; i < posEnd; i++) {
        if (updateOrCancel) {
          if (!cal.intervals[i] || cal.intervals[i].qty < 0) {
            return false;
          } else {
            cal.intervals[i].qty--;
          }
        } else {
          cal.intervals[i].qty++;
        }
      }
      return cal.intervals;
    } else {
      return false;
    }
  }

  returnArrayPos(hourStart, minuteStart, hourEnd, minuteEnd) {
    if (hourStart > hourEnd) {
      hourEnd = hourEnd + 24;
    }
    let arrayPos = (hourEnd - hourStart) * 4;
    if (hourStart != 0) {
      arrayPos -= minuteStart / 15;
    }
    if (minuteEnd != 0) {
      arrayPos += minuteEnd / 15;
    }
    return arrayPos;
  }

  evaluateIntervalCaseReturnPos(store, time) {
    let timeArray = time.split(":");
    let timehour = Number(timeArray[0]);
    let timeMinutes = Number(timeArray[1]);
    if (timeMinutes == 0 && timehour == 24) {
      timeMinutes = 45;
      timehour--;
    } else if (timeMinutes == 0 && timehour != 0) {
      timeMinutes = 45;
      timehour--;
    } else if (timeMinutes > 15) {
      timeMinutes -= 15;
    }
    if (store.open24Hours) {
      return this.returnArrayPos(0, 0, timehour, timeMinutes);
    } else {
      let ret = this.evaluateIfHourIsContainedInShift(store.open, store.closes, timehour, timeMinutes, false);
      if (ret >= 0) {
        return ret;
      }
      if (store.secondShift) {
        return this.evaluateIfHourIsContainedInShift(store.secondOpen, store.secondCloses, timehour, timeMinutes, true);
      }
    }
  }

  evaluateIfHourIsContainedInShift(open, close, timehour, timeMinutes, secondShift) {
    let startTimeArray;
    let endTimeArray;
    let startHour;
    let startMinute;
    let endHour;
    let endMinute;
    startTimeArray = open.split(":");
    endTimeArray = close.split(":");
    startHour = Number(startTimeArray[0]);
    startMinute = Number(startTimeArray[1]);
    endHour = Number(endTimeArray[0]);
    endMinute = Number(endTimeArray[1]);
    if (endHour < startHour) {
      endHour += 24;
    }
    let evaluate = timehour >= startHour && timehour <= endHour;
    if (evaluate && timehour == startHour) {
      evaluate = timeMinutes > startMinute;
    }
    if (evaluate && timehour == endHour) {
      evaluate = timeMinutes < endMinute;
    }
    if (evaluate) {
      if (secondShift) {
        return this.firstArrayLenght - 1 + this.returnArrayPos(startHour, startMinute, timehour, timeMinutes);
      }
      return this.returnArrayPos(startHour, startMinute, timehour, timeMinutes);
    }
    return -1;
  }
  getAllFutureBookingsForStore(storeId) {
    let now = moment(moment(), 'YYYY-MM-DD HH:mm');
    return this.afs.collection<Bookings>('bookings',
      ref => ref.where('store.id', '==', storeId).where('bookingState', '==', (Enums.bookingStatus.Creada || Enums.bookingStatus.Aceptada)).where('bookingDate', '>', now.format("YYYY-MM-DD")).orderBy('bookingDate', 'desc')).snapshotChanges().map(actions => {
        return actions.map(a => {
          const data = a.payload.doc.data() as Bookings;
          const id = a.payload.doc.id;
          return { id, ...data };
        });
      });
  }

  updateBookingCalendarWithCurrentBookings(store: Store) {
    let day;
    let month;
    let date;
    let flag = false;
    let batch;;
    let doc;
      this.getAllFutureBookingsForStore(store.id).take(1).subscribe(res => {
        let i = 0;
        batch = firebase.firestore().batch();
        if (res && res.length > 0) {
          for (let book of res) {
            if (book.bookingState != "eliminada" && book.bookingState != "cancelada") {
              date = moment(book.bookingDate);
              day = date.date();
              month = date.month() + 1;
              this.getBookingCalendarForDay(store.id, day, month, book.guestQuantity).take(1).subscribe(myBook => {
                let cal = myBook[0];
                if (myBook != undefined && myBook.length > 0) {
                  this.getNextDayCalendar(cal).take(1).subscribe(cal2 => {
                    batch = firebase.firestore().batch();
                    let cal2res;
                    if (cal2[0]) {
                      cal2res = cal2[0];
                    } else {
                      cal2res = false;
                    }
                    if (this.getIfTimeFits(store, book.bookingHour, cal, cal2res, false, true)) {
                      if (this.getTimeFitsSplit()) {
                        let miss = this.getMissing();
                        let ints1 = this.getIntervalsToUpdate(store, book.bookingHour, cal, true, false);
                        let ints2 = this.getIntervalsToUpdate(store, book.bookingHour, cal2res, true, miss);
                        let doc = this.afs.collection('bookingsCalendar').doc(cal.id);
                        batch.update(doc.ref, {
                          intervals: ints1
                        });
                        let doc2 = this.afs.collection('bookingsCalendar').doc(cal2res.id);
                        batch.update(doc2.ref, {
                          intervals: ints2
                        });
                      } else {

                        let ints1 = this.getIntervalsToUpdate(store, book.bookingHour, cal, true, false);
                        let doc = this.afs.collection('bookingsCalendar').doc(cal.id);
                        batch.update(doc.ref, {
                          intervals: ints1
                        });
                      }
                    } else {
                      let doc = this.afs.collection('bookings').doc(book.id);
                      batch.update(doc.ref, {
                        bookingState: Enums.bookingStatus.Cancelada
                      });
                    }
                    i++;
                    if (i == res.length) {
                      doc = this.afs.collection('stores').doc(store.id);
                      batch.update(doc.ref, {
                        isEditing: false
                      });
                      this.events.publish("finishedBatch");
                      batch.commit();
                    } else {
                      batch.commit();
                    }
                  });
                } else {
                  i++;
                  batch = firebase.firestore().batch();
                  doc = this.afs.collection('bookings').doc(book.id);
                  batch.update(doc.ref, {
                    bookingState: Enums.bookingStatus.Cancelada
                  });
                  if (i == res.length) {
                    doc = this.afs.collection('stores').doc(store.id);
                    batch.update(doc.ref, {
                      isEditing: false
                    });
                    this.events.publish("finishedBatch");
                    batch.commit();
                  } else {
                    batch.commit();
                  }
                }
              });
            } else {
              i++;
              batch = firebase.firestore().batch();
              if (i == res.length) {
                doc = this.afs.collection('stores').doc(store.id);
                batch.update(doc.ref, {
                  isEditing: false
                });
                this.events.publish("finishedBatch");
                batch.commit();
              } else {
                batch.commit();
              }
            }
          }
        } else {
          batch = firebase.firestore().batch();
          doc = this.afs.collection('stores').doc(store.id);
          batch.update(doc.ref, {
            isEditing: false
          });
          this.events.publish("finishedBatch");
          batch.commit();
        }
      });
  }
  getAll(storeId, ret) {
    let book;
    const db = firebase.firestore();
    const collection = db.collection('bookingsCalendar');
    let query = collection.where('storeId', '==', storeId);
    return new Promise((resolve, reject) => {
      query.get().then(snapshot => {
        snapshot.forEach(doc => {
          book = doc.data();
          book.id = doc.id;
          ret.push(book);
        });
        resolve(ret);
      });
    });
  }

  getAllFutureTakeAways(storeId: string, tak){
    let takeaw;
    const db = firebase.firestore();
    const collection = db.collection('takeAwayOpenings');
    let query = collection.where('storeId', '==', storeId);
    return new Promise((resolve, reject) =>{
      query.get().then(snapshot =>{
        snapshot.forEach(doc =>{
          takeaw = doc.data();
          takeaw.id = doc.id;
          tak.push(takeaw);
        });
        resolve(tak);
      });
    });
  }

  getAllFutureBookings(storeId, bok){
    let booking;
    const db = firebase.firestore();
    const collection = db.collection('bookings');
    let query = collection.where('store.id', '==', storeId ).where('bookingState', '==', Enums.bookingStatus.Aceptada);
    return new Promise((resolve,reject) =>{
      query.get().then(snapshot =>{
        snapshot.forEach(doc =>{
          booking = doc.data();
          booking.id = doc.id;
          bok.push(booking);
        });
        resolve(bok);
      })
    })
  }

  getNotAcceptedBookings(storeId, book){
    let bookingN;
    const db = firebase.firestore();
    const collection = db.collection('bookings');
    let query = collection.where('store.id', '==', storeId).where('bookingState', '==', Enums.bookingStatus.Creada);
    return new Promise((resolve, reject) =>{
      query.get().then(snapshot =>{
        snapshot.forEach(doc =>{
          bookingN = doc.data();
          bookingN.id = doc.id;
          book.push(bookingN);
        });
        resolve(book);
      });
    });
  }
  generateIntervalsForStore(store: Store) {
    let bookings = new Array<BookingsCalendar>();
    this.getAll(store.id, bookings).then(res => {
      let fix: any = res;
      let batch = firebase.firestore().batch();
      for (let r of fix) {
        batch.delete(this.afs.doc('bookingsCalendar/' + r.id).ref);
      }
      batch.commit()
        .then(res => {
          this.calculateIntervals(store);
          batch = this.executeBatch(store, 0, true, 1);
          batch.commit()
            .then(res => {
              batch = this.executeBatch(store, 1, false, 1);
              batch.commit()
                .then(res => {
                  console.log("UPDATING BOOKS WITH CALENDAR");
                  this.updateBookingCalendarWithCurrentBookings(store);
                }, err => console.error(err));
            }, err => console.error(err));
          });
        }, err => console.error(err));
  }

  calculateOpenDays(store: Store, int) {
      let today = moment(moment(), 'YYYY-MM-DD HH:mm');
      let year = today.year();
      let month = today.month() + 1 + int;
      if (month == 13) {
        year++;
        month = 1;
      }
      let firstDayofmonth = moment(year + "-" + month + "-" + 1);
      let daysLength = firstDayofmonth.daysInMonth();
      this.openDays = [];
      this.generateDaysArrayForMonth(year, month, daysLength, store.closedDays);
  }

  generateDaysArrayForMonth(currentYear, currentMonth, monthLength, closedDays: Array<ClosedDay>) {
    let currentDay;
    let flag = true;
    console.log("my closedDays", closedDays);
    for (var i = 1; i <= monthLength; i++) {
      if (closedDays && closedDays.length > 0) {
        currentDay = moment(currentYear + "-" + currentMonth + "-" + i);
        for (let day of closedDays) {
          if (currentDay.format("YYYY-MM-DD") == moment(day.day).format("YYYY-MM-DD")) {
            flag = false;
          }
        }
        if (flag) {
          this.openDays.push({
            day: i,
            month: currentMonth
          });
        }
        flag = true;
      } else {
        this.openDays.push({
          day: i,
          month: currentMonth
        });
      }
    }
  }
  update(bookingId, printed: boolean) {
    return this.afs.doc<Bookings>('bookings/' + bookingId).update({
      printed: printed,
      updatedAt: Date.now(),
  });
}
  executeBatch(store: Store, int, firstRun, entry) {
    let batch = firebase.firestore().batch();
    this.calculateOpenDays(store, int);
    for (var i = 1; i < this.tableArrays.length; i++) {
      firstRun = true;
      if (this.tableArrays[i] && this.tableArrays[i] != 0) {
        //  this.currentCalendar.guestQty = i; 
        for (let day of this.openDays) {
          if (firstRun) {
            for (let int of this.intervals) {
              int.qty = this.tableArrays[i];
            }
            firstRun = false;
          }
          let ref = this.afs.collection('bookingsCalendar').ref.doc();
          entry++;
          batch.set(ref, {
            storeId: store.id,
            guestQty: i,
            month: day.month,
            day: day.day,
            intervals: this.intervals
          });
        }
      }
    }
    return batch;
  }

  calculateStoreTableCapacities(tables) {
    let temporalArray = [tables.length].fill(0);
    for (let table of tables) {
      if (temporalArray[table.capacity]) {
        temporalArray[table.capacity]++;
      } else {
        temporalArray[table.capacity] = 1;
      }
    }
    this.tableArrays = temporalArray;
    return temporalArray;
  }
  setStoreEditing(storeId: string, editing: boolean) {
    return this.generalProvider.getServerIncremental().then(time => {
      return this.afs.doc('stores/' + storeId).update({
        isEditing: editing,
        updatedAt: time,
      });
    });
  }
  setIsEditing(old, resto, cal) {
    let flag = false;
    if (cal) {
      flag = true;
    } else {
      flag = this.checkChangedBookingCalendar(old, resto);
    }
    if (flag) {
      this.calculateStoreTableCapacities(resto.tables);
      this.generateIntervalsForStore(resto);
    } else {
      this.setStoreEditing(resto.id, false);
      this.events.publish("finishedBatch");
    }
  }

  checkChangedBookingCalendar(old, resto) {

    let closedDay =true;
    if(old.closedDay && resto.closedDay){
      closedDay = !this.arrayEquals(old.closedDay, resto.closedDay);
    }else if(!old.closedDay || !resto.closedDay){
      closedDay =false;
    }
    let timeDifference = (resto.open24Hours != old.open24Hours) || (resto.secondShift != old.secondShift) || (resto.secondShift && resto.secondOpen != old.secondOpen)
      || (resto.secondShift && resto.secondCloses != old.secondCloses) || (resto.stay != old.stay) || (resto.open != old.open) || (resto.closes != old.closes);
    let table2 = this.calculateStoreTableCapacities(old.tables);
    let table1 = this.calculateStoreTableCapacities(resto.tables)
    let table = !this.arrayEquals(table1, table2);
    return closedDay || timeDifference || table
  }

  arrayEquals(old, current) {
    if (old.length != current.length) return false;
    for (let i = 0; i < old.length; i++) {
      if (old[i] != current[i]) {
        return false;
      }
    }
    return true;
  }

  getIfTimeFits(store, time, cal, cal2, full, updateOrCancel) {
    this.calculateIntervals(store);
    if (!store.stay || store.stay <= 0) {
      store.stay = 30;
    }
    this.timeFitsSplit = false;
    let amountOfIntervals;
    let posStart;
    if (!full) {
      posStart = Math.ceil(this.evaluateIntervalCaseReturnPos(store, time));
      amountOfIntervals = (store.stay / 15);
    } else {
      this.timeFitsSplit = true;
      posStart = 0;
      amountOfIntervals = full;
    }
    if (posStart != undefined && posStart >= 0) {
      let posEnd = Math.ceil(posStart + amountOfIntervals);
      let flag = true;
      if ((this.firstArrayLenght && (posEnd < this.firstArrayLenght || posStart > this.firstArrayLenght)) || !this.firstArrayLenght) {
        for (let i = posStart; i < posEnd; i++) {
          if (posStart > (cal.intervals.length - 1) || (cal2 && i == (cal.intervals.length - 1) && i < (cal.intervals.length))) {
            this.missing = posEnd - cal.intervals.length;
            if (cal2 == false) return false;
            return this.getIfTimeFits(store, "00:00", cal2, null, this.missing, updateOrCancel);
          } else if (updateOrCancel && (cal.intervals[i] == undefined || cal.intervals[i].qty <= 0)) {
            return false;
          }
        }
        return true;
      }
      return false;
    }
    return false;
  }

  getTimeFitsSplit() {
    return this.timeFitsSplit;
  }
  getMissing() {
    return this.missing;
  }

  getBookingCalendarById(id) {
    return this.afs.doc('bookingsCalendar/' + id).valueChanges();
  }
  getNextDayCalendar(cal: BookingsCalendar) {
    let month = cal.month;
    let day = cal.day;
    let today = moment(moment(), 'YYYY-MM-DD HH:mm');
    let currentYear = today.year();
    let currentMonth = today.month();
    if (month < currentMonth) currentYear++;
    let firstDayOfMonth = moment(currentYear + "-" + month + "-" + 1);
    let daysLength = firstDayOfMonth.daysInMonth();
    if (day == daysLength) {
      if (month == 12) {
        currentYear++;
        month = 1;
      } else {
        month++;
      }
    } else {
      day++;
    }
    return this.getBookingCalendarForDay(cal.storeId, day, month, cal.guestQty);
  }

  updateCalendarIntervals(calendar, intervals) {
    if (intervals) {
      return this.afs.doc<BookingsCalendar>('bookingsCalendar/' + calendar.id).update({
        intervals: intervals,
      });
    }
  }

  bookingTransactionSingle(store, time, calId, cal1, cal2, miss, updateOrCancel) {
    const documentReference = this.afs.doc<BookingsCalendar>('bookingsCalendar/' + calId);
    return firebase.firestore().runTransaction(t => {
      return t.get(documentReference.ref)
        .then(doc => {
          const calendar = doc.data();
          let firstCal = true;
          if (miss) {
            firstCal = false;
          }
          if (firstCal && updateOrCancel && !this.getIfTimeFits(store, time, calendar, cal2, false, updateOrCancel)) {
            throw "reservado";
          } else if (updateOrCancel && !this.getIfTimeFits(store, time, cal1, calendar, false, updateOrCancel)) {
            throw "reservado";
          }
          let ints = this.getIntervalsToUpdate(store, time, calendar, updateOrCancel, miss);
          if (ints) {
            t.update(documentReference.ref, {
              intervals: ints
            });
          }
        });
    });
  }
  printBookings(book){
    let customer = this.customer;
    let bookdate = moment(book.bookingDate).format('DD-MM-YYYY HH:mm:ss')
        if(book.bookingState == Enums.bookingStatus.Creada || book.bookingState == undefined){
          let printer = new Recta(this.store.printHostNumber, '1811');
            printer.open().then(function (){
              printer.align('center')
              .bold(true)
              .text('Reserva Creada')
              .underline(false)
              .text('')
              .underline(false)
              .text('')
              .underline(false)
              .text('')
              .bold(true)
              .text('Fecha de Reserva: ' + bookdate)
              .bold(false)
              .underline(false)
              .text('Fecha de Creacion: ' + book.createdAt)
              .bold(false)
              .underline(false)
              .text('Numero de Reserva: ' + book.bookingNumber)
              .underline(false)
              .bold(true)
              .text('')
              .underline(false)
              .text('')
              .underline(false)
              .text('Nombre de Usuario: ' + customer.name)
              .text('')
              .underline(false)
              .text('')
              .underline(false)
              .text('')
              .underline(false)
              .text('')
              .underline(false)
              .text('')
              .underline(false)
              .text('')
              .underline(false)
              .cut()
              .print()
            });
        }
  }

}
