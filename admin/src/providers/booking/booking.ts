import { Injectable } from '@angular/core';
import { AngularFirestore, AngularFirestoreCollection } from "angularfire2/firestore";
import { Bookings } from "../../models/bookings";
import { Store } from '../../models/store';
import moment from 'moment';
import { Events } from 'ionic-angular';
import firebase from 'firebase';
import { TakeAwayOpening } from '../../models/takeAwayOpening';
import { SoundsProvider } from '../sounds/sounds';
import { Table } from '../../models/table';
import { GeneralProvider } from '../API/general/general';
import { Customer } from '../../models/customer';
import { Interval } from '../../models/interval';
import * as Enums from '../../app/enums';
import { CustomerNotificationProvider } from '../customerNotification/customerNotification';
import { DaySchedule } from '../../models/daySchedule';
import { PushNotificationProvider } from '../pushNotifications/pushNotifications';
import { NotificationBadgesProvider } from '../notificationBadges/notificationBadges';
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
  private intervalArray: Array<Interval>;
  private timeFitsSplit: boolean;
  private missing: number;
  private tableArrays: number[];
  private openDays: Array<any>;
  private store: Store;
  private tableBook: Table;
  private firstLoad: boolean = true;
  dayOpenStatusText: any
    ;

  constructor(public afs: AngularFirestore, public events: Events, public soundsProvider: SoundsProvider,
    public notificationBadgesProvider: NotificationBadgesProvider, public generalProvider: GeneralProvider, 
    public customerNotificationProvider: CustomerNotificationProvider, public pushProvider: PushNotificationProvider) {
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
        if (book.userId) { //if not manual bookings from admin
          this.getCustomerByIdFromBooking(book.userId).subscribe(cus => {
            this.customer = cus;
          });
        }
        this.get(book.store.id).subscribe(store => {
          this.store = store;
        });
        if (this.bookings) {
          this.bookings = this.bookings.filter((boo) => {
            return boo.id != book.id;
          });
        } else {
          this.bookings = [];
        }
        this.bookings.push(book);

        if (this.soundsProvider.getOnOff() && !this.firstLoad) {
          this.soundsProvider.playBookSound();
        }
        this.firstLoad = false;
        this.events.publish('foundNewBook', this.bookings);
      }
    });
  }

  getAllBooks() {
    return this.bookings;
  }
  add(store: Store, bookingDate: any, bookingHour: string, guestQuantity: number, observations: string, time) {
    let now = moment(time, 'YYYY-MM-DD HH:mm');
    let orders = [];
    let bookingDateFormatted = moment(bookingDate.dateObj, "YYYY-MM-DD").format("YYYY-MM-DD");
    let bookingDateHour = moment(bookingDateFormatted + " " + bookingHour, "YYYY-MM-DD HH:mm").format("YYYY-MM-DD HH:mm");
    let status = Enums.bookingStatus.Aceptada;
    return new Promise<any>((resolve, reject) => {
      return this.generalProvider.getServerIncremental().then(incremental => {
        this.generalProvider.getServerTime().then(time => {
          resolve(this.addBook(store, bookingDate, bookingHour, guestQuantity, observations, status, time, incremental));
        });
      });
    });
  }

  addBook(store: Store, bookingDate: any, bookingHour: string, guestQuantity: number, observations: string, status: string, time, interval) {
    let now = moment(time, 'YYYY-MM-DD HH:mm');
    let orders = [];
    let tableNumber = 0;
    let tableCapacity = 0;
    let bookingDateFormatted = moment(bookingDate.dateObj, "YYYY-MM-DD").format("YYYY-MM-DD");
    let bookingDateHour = moment(bookingDateFormatted + " " + bookingHour, "YYYY-MM-DD HH:mm").format("YYYY-MM-DD HH:mm");
    let createdAt = moment(now.format(), moment.ISO_8601).format("DD-MM-YYYY HH:mm");
    if (this.tableBook) {
      tableNumber = this.tableBook.numberId;
      tableCapacity = this.tableBook.capacity;
    }
    return this.afs.collection<Bookings>('bookings').add({
      userId: 'Manual Booking',
      bookingDate: bookingDateHour,
      bookingHour: bookingHour,
      bookingNumber: this.randomise(10000, 99999),
      guestQuantity: Number(guestQuantity),
      bookingObservations: observations,
      bookingState: status,
      updatedAt: interval,
      createdAt: createdAt,
      store: {
        id: store.id,
        name: store.name,
        city: store.city,
        address: store.address,
        hasAvailability: store.hasAvailability,
        lat: store.lat,
        long: store.long,
        photo: store.photo,
        rating: store.rating
      },
      orders: orders
    });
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
  
  cancelBooking(book, reasons) {
    return this.generalProvider.getServerIncremental().then(time => {
      return this.afs.doc('bookings/' + book.id).update({
        bookingState: Enums.bookingStatus.Cancelada,
        updatedAt: time,
      });
    }).then(() => {
      this.pushProvider.sendPush("Su reserva en " + book.store.name + " ha sido cancelada", "Su reserva para el " + moment(book.bookingDate).format('DD-MM-YYYY HH:mm') + " ha sido cancelada, el motivo es: " + reasons.reason, book.userId);
      this.customerNotificationProvider.notifyCustomerBooking(book.userId);
    });
  }

  getCustomerByIdFromBooking(id) {
    return this.afs.doc<Customer>('customers/' + id).valueChanges();
  }

  changeTableTransaction(date, store: Store, tableNumChange, tableNumOriginal, incremental) {
    const documentReference = this.afs.doc<Store>('stores/' + store.id);
    // running the transaction
    return firebase.firestore().runTransaction(t => {
      return t.get(documentReference.ref)
        .then(doc => {
          let store = doc.data();
          store.tables[tableNumChange - 1].isBusy = true;
          store.tables[tableNumChange - 1].hasMovement = true;
          store.tables[tableNumChange - 1].hasWaiter = store.tables[tableNumOriginal - 1].hasWaiter;
          store.tables[tableNumOriginal - 1].isBusy = false;
          store.tables[tableNumOriginal - 1].hasMovement = false;
          store.tables[tableNumOriginal - 1].hasWaiter = false;
          t.update(documentReference.ref, {
            updatedAt: incremental,
            tables: store.tables,
          });
        });
    });
  }

  storeIsOpen(store) {
    let time = moment();
    this.dayOpenStatusText = false;
    return store.availability && this.checkIfDateIsValid(store, time);
  }

  checkIfDateIsWithinStoreTime(day: DaySchedule, date) {
    let now = moment(date, 'YYYY-MM-DD');
    let nowFormat = now.format('YYYY-MM-DD');
    let nowFormatWithHour = now.format('YYYY-MM-DD HH:mm');
    let storeOpen;
    let storeCloses;
    let openFormatted;
    let closesFormatted;
    let zeroHourFormatted;
    if (day.firstOpen) {
      this.dayOpenStatusText = day.firstOpen + "h a " + day.firstCloses + "h";
    }
    if (day.open24Hours) {
      this.dayOpenStatusText = '24 Horas'
      return this.dayOpenStatusText;
    } else if (day.secondShift) {
      storeOpen = moment(nowFormat + " " + day.secondOpen, 'YYYY-MM-DD HH:mm');
      storeCloses = moment(nowFormat + " " + day.secondCloses, 'YYYY-MM-DD HH:mm');
      if (day.firstCloses < day.firstOpen && now > storeOpen) {
        storeCloses.add(1, 'day');
      }
      openFormatted = storeOpen.format('YYYY-MM-DD HH:mm');
      closesFormatted = storeCloses.format('YYYY-MM-DD HH:mm');
      this.dayOpenStatusText = day.firstOpen + "h a " + day.firstCloses + "h y de " + day.secondOpen + "h a " + day.secondCloses + "h";
      if (nowFormatWithHour > openFormatted && nowFormatWithHour < closesFormatted) {
        return this.dayOpenStatusText;
      }
    }

    storeOpen = moment(nowFormat + " " + day.firstOpen, 'YYYY-MM-DD HH:mm');
    storeCloses = moment(nowFormat + " " + day.firstCloses, 'YYYY-MM-DD HH:mm');
    zeroHourFormatted = moment(nowFormat + " " + '00:00', 'YYYY-MM-DD HH:mm').format('YYYY-MM-DD HH:mm');
    if (day.firstCloses < day.firstOpen && now > storeOpen) {
      storeCloses.add(1, 'day');
    }
    openFormatted = storeOpen.format('YYYY-MM-DD HH:mm');
    closesFormatted = storeCloses.format('YYYY-MM-DD HH:mm');
    if (nowFormatWithHour > openFormatted && nowFormatWithHour < closesFormatted) {
      return this.dayOpenStatusText;
    } else if (nowFormatWithHour > zeroHourFormatted && nowFormatWithHour < closesFormatted) {
      return this.dayOpenStatusText;
    }
    return false;
  }
  getText() {
    return this.dayOpenStatusText;
  }

  checkIfDateIsValid(store, date) {
    if (store.closedDays && store.closedDays.length != 0) {
      for (let mom of store.closedDays) {
        if (date.format("YYYY-MM-DD") == moment(mom.day).format("YYYY-MM-DD")) {
          this.dayOpenStatusText = 'El restaurante esta errado por hoy';
          return false;
        }
      }
    }
    let i = date.day();
    if (!store.daysSchedule || !store.daysSchedule[i - 1]) {
      this.dayOpenStatusText = 'El restaurante esta errado por hoy';
      return false;
    }
    return this.checkIfDateIsWithinStoreTime(store.daysSchedule[i - 1], date);
  }

  get(id: string) {
    return this.afs.doc<Store>('stores/' + id).valueChanges();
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

  getTakeAwaysForDay(date) {
    return this.afs.collection<TakeAwayOpening>('takeAwayOpenings',
      ref => ref.where('store.id', '==', this.storeId).where('createdAt', '==', JSON.parse(JSON.stringify(date))))
      .snapshotChanges().map(actions => {
        return actions.map(a => {
          const data = a.payload.doc.data() as TakeAwayOpening;
          const id = a.payload.doc.id;
          return { id, ...data };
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

  deleteBooking(bookingId) {
    return this.generalProvider.getServerIncremental().then(time => {
      return this.afs.doc('bookings/' + bookingId).update({
        bookingState: Enums.bookingStatus.Eliminada,
        updatedAt: time,
      });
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

  calculateIntervals(store, day, array) {
    this.intervalArray = array;
    let nextDayArray = [];
    let result = {};
    var bookMaxTime;
    var bookStartTime;
    var start = "00:00";
    var end = "24:00";
    var auxTime = moment().format('YYYY-MM-DD');
    var endTime = moment(auxTime + " " + end, "YYYY-MM-DD HH:mm");
    var startTime = moment(auxTime + " " + start, "YYYY-MM-DD HH:mm");
    if (day.open24Hours) {
      if (day.bookingMaxTime) {
        bookMaxTime = moment(auxTime + " " + day.bookingMaxTime, "YYYY-MM-DD HH:mm");
        bookStartTime = moment(auxTime + " " + day.bookingMinTime, "YYYY-MM-DD HH:mm");
        if (bookMaxTime < endTime) {
          endTime = bookMaxTime;
          end = day.bookingMaxTime;
        }
        if (startTime < bookStartTime) {
          startTime = bookStartTime;
          start = day.bookingMinTime;
        }
        nextDayArray = [];
      }
      this.intervalArray = this.generateIntervalsArray(start, end, 15, this.intervalArray);
      return { today: this.intervalArray, tomorrow: nextDayArray };
    } else {
      endTime = moment(auxTime + " " + day.firstCloses, "YYYY-MM-DD HH:mm");
      startTime = moment(auxTime + " " + day.firstOpen, "YYYY-MM-DD HH:mm");
      let withStoreStay = moment(auxTime + " " + day.firstCloses, "YYYY-MM-DD HH:mm").subtract(store.stay, 'minutes');
      if (withStoreStay < endTime) {
        endTime = withStoreStay;
      }
      if (endTime < startTime) {
        endTime.add(1, 'day');
      }
      if (day.bookingMaxTime && day.bookingMinTime) {
        bookMaxTime = moment(auxTime + " " + day.bookingMaxTime, "YYYY-MM-DD HH:mm");
        bookStartTime = moment(auxTime + " " + day.bookingMinTime, "YYYY-MM-DD HH:mm");
        if (bookMaxTime < bookStartTime) {
          bookMaxTime.add(1, 'day');
        }
        if (bookMaxTime < endTime) {
          endTime = bookMaxTime;

        } else {
          endTime.subtract(store.stay, 'minutes')
        }
        if (startTime < bookStartTime) {
          startTime = bookStartTime;
          start = day.bookingMinTime;
        }
      }
      start = startTime.format("HH:mm");
      end = endTime.format("HH:mm");
      if (!bookStartTime || bookStartTime < endTime) {
        var endTimeStay = startTime.add(store.stay, 'minutes');
        if (endTimeStay > endTime) {
          return "Por favor asegurese que la hora de apertura mas el tiempo de estadia sea menor a la hora de cierre menos el margen de apertura"
        }
      }
      if (startTime > moment(auxTime + " " + end, "YYYY-MM-DD HH:mm")) {
        nextDayArray = this.generateIntervalsArray("00:00", end, 15, nextDayArray);
        end = "24:00";
      }
      this.generateIntervalsArray(start, end, 15, this.intervalArray);
      if (day.secondShift) {
        endTime = moment(auxTime + " " + day.secondCloses, "YYYY-MM-DD HH:mm");
        startTime = moment(auxTime + " " + day.secondOpen, "YYYY-MM-DD HH:mm");
        let withStoreStay = moment(auxTime + " " + day.secondCloses, "YYYY-MM-DD HH:mm").subtract(store.stay, 'minutes');
        if (withStoreStay < endTime) {
          endTime = withStoreStay;
        }
        if (endTime < startTime) {
          endTime.add(1, 'day');
        }

        start = day.secondOpen;
        if (day.bookingMaxTime) {
          bookMaxTime = moment(auxTime + " " + day.bookingMaxTime, "YYYY-MM-DD HH:mm");
          bookStartTime = moment(auxTime + " " + day.bookingMinTime, "YYYY-MM-DD HH:mm");
          if (bookMaxTime < bookStartTime) {
            bookMaxTime.add(1, 'day');
          }
          if (bookMaxTime < endTime) {
            endTime = bookMaxTime;

          } else {
            endTime.subtract(store.stay, 'minutes');
          }
          if (startTime < bookStartTime) {
            startTime = bookStartTime;
            start = day.bookingMinTime;
          }
        }
        start = startTime.format("HH:mm");
        end = endTime.format("HH:mm");
        if (!bookMaxTime || bookMaxTime > startTime) {
          endTimeStay = startTime.add(store.stay, 'minutes');
          if (endTimeStay > endTime) {
            return "Por favor asegurese que la segunda hora de apertura del " + day.name + " mas el tiempo de estadia sea menor a la segunda hora de cierre menos el margen de apertura"
          }
        }
        if (startTime > moment(auxTime + " " + end, "YYYY-MM-DD HH:mm")) {
          nextDayArray = this.generateIntervalsArray("00:00", end, 15, nextDayArray);
          end = "24:00";
        }
        this.generateIntervalsArray(start, end, 15, this.intervalArray);
      }
    }
    return { today: this.intervalArray, tomorrow: nextDayArray };
  }

  generateIntervalsArray(startTime: string, endTime: string, intervalLengthMinutes: number, intervalArray) {
    let startSt = startTime.split(":");
    let start = Number(startSt[0]);
    let endSt = endTime.split(":");
    let end = Number(endSt[0]);

    let dateStartTime = moment(startTime, "HH:mm");
    let dateEndTime = moment(endTime, "HH:mm");
    let currentTime = dateStartTime;
    intervalArray.push({ hour: currentTime.format("HH:mm"), dateBooks: [] });
    while (dateEndTime.diff(currentTime, 'minutes', true) >= intervalLengthMinutes) {
      let nextTime = currentTime.add(intervalLengthMinutes, "minutes");
      intervalArray.push({ hour: currentTime.format("HH:mm"), dateBooks: [] });
      currentTime = nextTime;
    }
    return intervalArray;
  }
  getAllFutureBookingsForStore(storeId) {
    let now = moment(moment(), 'YYYY-MM-DD HH:mm');
    return this.afs.collection<Bookings>('bookings',
      ref => ref.where('store.id', '==', storeId).where('bookingState', '==', Enums.bookingStatus.Aceptada).where('bookingDate', '>', now.format("YYYY-MM-DD")).orderBy('bookingDate', 'desc')).snapshotChanges().map(actions => {
        return actions.map(a => {
          const data = a.payload.doc.data() as Bookings;
          const id = a.payload.doc.id;
          return { id, ...data };
        });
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

  getAllFutureTakeAways(storeId: string, tak) {
    let takeaw;
    const db = firebase.firestore();
    const collection = db.collection('takeAwayOpenings');
    let query = collection.where('storeId', '==', storeId);
    return new Promise((resolve, reject) => {
      query.get().then(snapshot => {
        snapshot.forEach(doc => {
          takeaw = doc.data();
          takeaw.id = doc.id;
          tak.push(takeaw);
        });
        resolve(tak);
      });
    });
  }

  getAllFutureBookings(storeId) {
    let booking;
    let bok = [];
    const db = firebase.firestore();
    const collection = db.collection('bookings');
    let query = collection.where('store.id', '==', storeId).where('bookingState', '==', Enums.bookingStatus.Aceptada);
    return new Promise((resolve, reject) => {
      query.get().then(snapshot => {
        snapshot.forEach(doc => {
          booking = doc.data();
          booking.id = doc.id;
          bok.push(booking);
        });
        resolve(bok);
      })
    })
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

  checkChangedCalendar(old, resto) {
    let customDates = true;
    if (old.customDates && resto.customDates) {
      customDates = !this.arrayEquals(old.customDates, resto.customDates);
    } else if (!old.customDates || !resto.customDates) {
      customDates = false;
    }
    return customDates;
  }

  checkChangedIntervals(old, resto) {
    return (resto.open != old.open) || (resto.open24Hours != old.open24Hours) || (resto.disableBookings != old.disableBookings) || (resto.bookingMinTime != old.bookingMinTime) || (resto.bookingMaxTime != old.bookingMaxTime) || (resto.secondShift != old.secondShift) || (resto.secondShift && resto.secondOpen != old.secondOpen)
      || (resto.secondShift && resto.secondCloses != old.secondCloses) || (resto.firstOpen != old.firstOpen) || (resto.firstCloses != old.firstCloses) || (resto.tableOfFourQty != old.tableOfFourQty)|| (resto.tableOfTwoQty != old.tableOfTwoQty);
  }

  checkChangesInSchedules(old, resto) {
    let result = false;
    if (old.daysSchedule && resto.daysSchedule) {
      if((resto.stay !=old.stay || resto.tableOfFourQty!=old.tableOfFourQty || resto.tableOfTwoQty!=old.tableOfTwoQty)){
        return true;
      }
      for (let i = 0; i < resto.daysSchedule.length; i++) {
        if (resto.daysSchedule[i]) {
          if (old.daysSchedule[i]) {
            result = result || this.checkChangedIntervals(old.daysSchedule[i], resto.daysSchedule[i]);
          } else {
            return true;
          }
        } else if (old.daysSchedule[i]) {
          return true;
        }
      }
    }
    return result;
  }

  arrayEquals(old, current) {
    if (old.length != current.length) return false;
    for (let i = 0; i < old.length; i++) {
      if (old[i].state != current[i].state || old[i].date != current[i].date) {
        return false;
      }
    }
    return true;
  }


}
