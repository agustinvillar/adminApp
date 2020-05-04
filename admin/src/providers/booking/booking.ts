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
import { BehaviorSubject } from 'rxjs';
import { DEFAULT_STORE_LOGO } from '../constants';
import { CommonCodeProvider } from '../common-code/common-code';
import { INTERVAL_MINUTES } from "../constants"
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
  private intervalArray: Array<Interval>;
  private tableArrays: number[];
  private tableBook: Table;
  private firstLoad: boolean = true;
  dayOpenStatusText: any;
  public bookingsSubject: BehaviorSubject<Array<Bookings>> = new BehaviorSubject<Array<Bookings>>([]);

  constructor(public afs: AngularFirestore, public events: Events, public soundsProvider: SoundsProvider,
    public notificationBadgesProvider: NotificationBadgesProvider, public generalProvider: GeneralProvider,
    public customerNotificationProvider: CustomerNotificationProvider, public pushProvider: PushNotificationProvider,
    public commonCodeProvider:CommonCodeProvider) {
  }

  // find orders by userId, sort by created time
  init(storeId) {
    this.storeId = storeId;
    this.bookingCollection = this.afs.collection<Bookings>('bookings',
      ref => ref.where('store.id', '==', this.storeId).orderBy('bookingDate', 'desc'));
    this.all().subscribe(res => {
      let books: any = res;
      this.bookings = books;
      this.bookingsSubject.next(this.bookings);
      if (this.soundsProvider.getOnOff() && !this.firstLoad) {
        this.soundsProvider.playBookSound();
      }
      this.firstLoad = false;
    });
  }

  getAllBooks() {
    return this.bookings;
  }

  add(store: Store, bookingDate: any, bookingHour: string, guestQuantity: number, observations: string, time, userName, userPhone, userMail) {
    let now = moment(time, 'YYYY-MM-DD HH:mm');
    let orders = [];
    let bookingDateFormatted = moment(bookingDate.dateObj, "YYYY-MM-DD").format("YYYY-MM-DD");
    let bookingDateHour = moment(bookingDateFormatted + " " + bookingHour, "YYYY-MM-DD HH:mm").format("YYYY-MM-DD HH:mm");
    let status = Enums.bookingStatus.Aceptada;
    return new Promise<any>((resolve, reject) => {
      return this.generalProvider.getServerIncremental().then(incremental => {
        this.generalProvider.getServerTime().then(time => {
          resolve(this.addBook(store, bookingDate, bookingHour, guestQuantity, observations, status, time, incremental, userName, userPhone, userMail));
        });
      });
    });
  }


  getBookingById(bookid) {
    return this.afs.doc<Bookings>('bookings/' + bookid).valueChanges();
  }



  updateStayConfirmed(bookingId: string) {
    return this.afs.doc<Bookings>('bookings/' + bookingId).update({
      bookingState:Enums.bookingStatus.asistida,
      stayConfirmedByStore:true
    });
  }

  addBook(store: Store, bookingDate: any, bookingHour: string, guestQuantity: number, observations: string, status: string, time, interval, name, phone, mail) {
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
    if (!store.logoImage) {
      store.logoImage = DEFAULT_STORE_LOGO;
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
      userEmail: mail,
      userPhone: phone,
      userName: name,
      manualBooking: true,
      store: {
        id: store.id,
        name: store.name,
        city: store.city,
        address: store.address,
        hasAvailability: store.hasAvailability,
        lat: store.lat,
        long: store.long,
        photo: store.logoImage,
        rating: store.rating
      },
      orders: orders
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
          store.tables[tableNumChange - 1].mailWaiter = store.tables[tableNumOriginal - 1].mailWaiter;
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
      if ((this.commonCodeProvider.checkIfIneedToAddOneDay(nowFormat,day.secondOpen, day.secondCloses)) && now > storeOpen) {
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
    if (this.commonCodeProvider.checkIfIneedToAddOneDay(nowFormat,day.firstOpen, day.firstCloses) && now > storeOpen) {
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
    if (!store.daysSchedule || !store.daysSchedule[i]) {
      this.dayOpenStatusText = 'El restaurante esta errado por hoy';
      return false;
    }
    return this.checkIfDateIsWithinStoreTime(store.daysSchedule[i], date);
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
    var bookEndTime;
    var bookStartTime;
    var start = "00:00";
    var end = "23:45";
    var firstEnd;
    var secondStart;
    var auxTime = moment().format('YYYY-MM-DD');
    var endTime = moment(auxTime + " " + end, "YYYY-MM-DD HH:mm");
    var startTime = moment(auxTime + " " + start, "YYYY-MM-DD HH:mm");
    var firstEndTime;
    var secondStartTime;
    var acrossShifts = false;
    if (day.open24Hours) {
      if (day.bookingMaxTime) {
        bookEndTime = moment(auxTime + " " + day.bookingMaxTime, "YYYY-MM-DD HH:mm");
        bookStartTime = moment(auxTime + " " + day.bookingMinTime, "YYYY-MM-DD HH:mm");
        endTime = bookEndTime;
        end = day.bookingMaxTime;
        startTime = bookStartTime;
        start = day.bookingMinTime;
        nextDayArray = [];
        if (startTime > endTime) {
          nextDayArray = this.generateIntervalsArray("00:00", end, nextDayArray);
          end = '23:45';
        }
      }
      this.intervalArray = this.generateIntervalsArray(start, end, this.intervalArray);
      return { today: this.intervalArray, tomorrow: nextDayArray };
    } else {
      //setting my start time as the first open time. 
      startTime = moment(auxTime + " " + day.firstOpen, "YYYY-MM-DD HH:mm");
      //setting my end time as my firt closes with the store stay subtracted. 
      let withStoreStay = moment(auxTime + " " + day.firstCloses, "YYYY-MM-DD HH:mm").subtract(store.stay, 'minutes');
      withStoreStay = moment(auxTime + " " + withStoreStay.format('HH:mm'), "YYYY-MM-DD HH:mm")
      endTime = withStoreStay;
      //if there are custom dates. 
      if (day.bookingMaxTime && day.bookingMinTime) {
        bookEndTime = moment(auxTime + " " + day.bookingMaxTime, "YYYY-MM-DD HH:mm").subtract(store.stay, 'minutes');
        bookEndTime = moment(auxTime + " " +  bookEndTime.format('HH:mm'), "YYYY-MM-DD HH:mm");
        bookStartTime = moment(auxTime + " " + day.bookingMinTime, "YYYY-MM-DD HH:mm");
        //I need to evaluate if custom dates are whithin a single shift, or across. 
        //if the custom times are greater than the first shift, or whithin the first shift I only need to generate the array for today once. 
        if ((bookStartTime > startTime && bookStartTime > endTime) || (bookStartTime >= startTime && bookEndTime <= endTime)) {
          startTime = bookStartTime;
          endTime = bookEndTime;
          // if the custom times are across shifts, I need to generate the array for today twice. 
        } else if (day.secondShift) {
          startTime = bookStartTime;
          firstEndTime = endTime;
          secondStartTime = moment(auxTime + " " + day.secondOpen, "YYYY-MM-DD HH:mm");
          endTime = bookEndTime;
          acrossShifts = true;
        }
        // if there arent custom dates but there is a second shift I need to generate the array for today twice, taking into account store stay time. 
      } else if (day.secondShift) {
        firstEndTime = endTime;
        secondStartTime = moment(auxTime + " " + day.secondOpen, "YYYY-MM-DD HH:mm");
        endTime = moment(auxTime + " " + day.secondCloses, "YYYY-MM-DD HH:mm").subtract(store.stay, 'minutes');
        endTime = moment(auxTime + " " +  endTime.format('HH:mm'), "YYYY-MM-DD HH:mm")
        acrossShifts = true;
      }

      // Now that I have set all my times. I need to write the array and check if I need to also write next days array. 
      start = startTime.format('HH:mm');
      //if my times end on the next day then I need to generate the array for next day and limit todays endtime to midnight.
      let endUpdated = moment(endTime.format("YYYY-MM-DD HH:mm"))
      let startUpdated = moment(startTime.format("YYYY-MM-DD HH:mm"))

      let diff = startUpdated.add(1, 'day').diff(endUpdated, 'hours');
      end = endUpdated.format('HH:mm');
      if (diff > 24 || end == "00:00") {
        nextDayArray = this.generateIntervalsArray("00:00", end, nextDayArray);
        end = '23:45';
      }
      //now I finished checking for nex days array, I generate my array for today according to shift distribution. 
      if (acrossShifts) {
        firstEnd = firstEndTime.format('HH:mm');
        secondStart = secondStartTime.format('HH:mm');
        this.intervalArray = this.generateIntervalsArray(start, firstEnd, this.intervalArray);
        this.intervalArray = this.generateIntervalsArray(secondStart, end, this.intervalArray);
      } else {
        this.intervalArray = this.generateIntervalsArray(start, end, this.intervalArray);
      }
    }
    return { today: this.intervalArray, tomorrow: nextDayArray };
  }

  generateIntervalsArray(startTime: string, endTime: string, intervalArray) {
    let startSt = startTime.split(":");
    let start = Number(startSt[0]);
    let endSt = endTime.split(":");
    let end = Number(endSt[0]);

    let dateStartTime = moment(startTime, "HH:mm");
    let dateEndTime = moment(endTime, "HH:mm");
    let currentTime = dateStartTime;
    intervalArray.push({ hour: currentTime.format("HH:mm"), dateBooks: [] });
    while (dateEndTime.diff(currentTime, 'minutes', true) >= INTERVAL_MINUTES) {
      let nextTime = currentTime.add(INTERVAL_MINUTES, "minutes");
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
      || (resto.secondShift && resto.secondCloses != old.secondCloses) || (resto.firstOpen != old.firstOpen) || (resto.firstCloses != old.firstCloses) || (resto.bookingGuestQty != old.bookingGuestQty);
  }

  checkChangesInSchedules(old, resto) {
    let result = false;
    if (old.daysSchedule && resto.daysSchedule) {
      if ((resto.stay != old.stay || resto.bookingGuestQty != old.bookingGuestQty)) {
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

  isRestoClosed(prevResto: Store, restaurant: Store) {
    if(prevResto.availability && !restaurant.availability) return true;
    return false;
  }

}
