import { Injectable } from '@angular/core';
import { AngularFirestore, AngularFirestoreCollection } from "angularfire2/firestore";
import { Bookings } from "../../models/bookings";
import { Store } from '../../models/store';
import moment from 'moment';
import { Events } from 'ionic-angular';
import firebase from 'firebase';
import { TakeAwayOpening } from '../../models/takeAwayOpening';
import { SoundsProvider } from '../sounds/sounds';
import { GeneralProvider } from '../API/general/general';
import { Customer } from '../../models/customer';
import { Interval } from '../../models/interval';
import * as Enums from '../../app/enums';
import { CustomerNotificationProvider } from '../customerNotification/customerNotification';
import { DaySchedule } from '../../models/daySchedule';
import { PushNotificationProvider } from '../pushNotifications/pushNotifications';
import { NotificationBadgesProvider } from '../notificationBadges/notificationBadges';
import { BehaviorSubject } from 'rxjs';
import { DEFAULT_STORE_LOGO, TWENTY_THREE_FORTY_FIVE, ZERO_HOURS, TWENTY_FOUR } from '../constants';
import { CommonCodeProvider } from '../common-code/common-code';
import { INTERVAL_MINUTES } from "../constants"
import { StoreProvider } from '../store/store';
import { PaymentProvider } from '../payment/payment';
import Swal from 'sweetalert2'
import { SettingProvider } from '../setting/setting';
import { User } from '../../models/user';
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
  dayOpenStatusText: any;
  public bookingsSubject: BehaviorSubject<Array<Bookings>> = new BehaviorSubject<Array<Bookings>>([]);

  constructor(public afs: AngularFirestore, public events: Events, public soundsProvider: SoundsProvider,
    public notificationBadgesProvider: NotificationBadgesProvider, public generalProvider: GeneralProvider,
    public customerNotificationProvider: CustomerNotificationProvider, public pushProvider: PushNotificationProvider,
    public commonCodeProvider: CommonCodeProvider, public storeProvider: StoreProvider,
    public paymentProvider: PaymentProvider, public settingsProvider: SettingProvider) { }

  // find orders by userId, sort by created time
  init(storeId) {
    this.storeId = storeId;
    this.bookingCollection = this.afs.collection<Bookings>('bookings',
      ref => ref.where('store.id', '==', this.storeId).orderBy('bookingDate', 'desc'));
    this.all().subscribe(res => {
      let books: any = res;
      this.bookings = books;
      this.bookingsSubject.next(this.bookings);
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

  getBookingByIdMemory(bookid) {
    return this.bookings.find(book => {
      return book.id == bookid;
    })
  }

  updateStayConfirmed(bookingId: string) {
    return this.afs.doc<Bookings>('bookings/' + bookingId).update({
      bookingState: Enums.bookingStatus.asistida,
      stayConfirmed: true
    });
  }

  addBook(store: Store, bookingDate: any, bookingHour: string, guestQuantity: number, observations: string, status: string, time, interval, name, phone, mail) {
    let now = moment(time, 'YYYY-MM-DD HH:mm');
    let orders = [];
    let bookingDateFormatted = moment(bookingDate.dateObj, "YYYY-MM-DD").format("YYYY-MM-DD");
    let bookingDateHour = moment(bookingDateFormatted + " " + bookingHour, "YYYY-MM-DD HH:mm").format("YYYY-MM-DD HH:mm");
    let createdAt = this.generalProvider.getCalculatedTime().format("DD-MM-YYYY HH:mm");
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

  cancelBooking(book, reasons) {
    return this.generalProvider.getServerIncremental().then(time => {
      return this.afs.doc('bookings/' + book.id).update({
        bookingState: Enums.bookingStatus.Cancelada,
        updatedAt: time,
        cancellationDate: this.generalProvider.getCalculatedTime().format("DD-MM-YYYY HH:mm").toString()
      });
    }).then(() => {
      this.pushProvider.sendPush("Su reserva en " + book.store.name + " ha sido cancelada", "Su reserva para el " + moment(book.bookingDate).format('DD-MM-YYYY HH:mm') + " ha sido cancelada. Motivo: " + reasons.reason, book.userId);
      this.customerNotificationProvider.notifyCustomerBooking(book.userId);
    });
  }

  getCustomerByIdFromBooking(id) {
    return this.afs.doc<Customer>('customers/' + id).valueChanges();
  }

  getAdminById(id) {
    return this.afs.doc<User>('admins/' + id).valueChanges();
  }

  storeIsOpen(store) {
    let time = this.generalProvider.getCalculatedTime();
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
      if ((this.commonCodeProvider.checkIfIneedToAddOneDay(day.secondOpen, day.secondCloses)) && now > storeOpen) {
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
    if (this.commonCodeProvider.checkIfIneedToAddOneDay(day.firstOpen, day.firstCloses) && now > storeOpen) {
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
    var auxTime = this.generalProvider.getCalculatedTime().format('YYYY-MM-DD');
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
      //setting my end time as my firt closes 
      endTime = moment(auxTime + " " + day.firstCloses, "YYYY-MM-DD HH:mm");;
      //if there are custom dates. 
      if (day.bookingMaxTime && day.bookingMinTime) {
        bookEndTime = moment(auxTime + " " + day.bookingMaxTime, "YYYY-MM-DD HH:mm");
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
        // if there arent custom dates but there is a second shift I need to generate the array for today twice. 
      } else if (day.secondShift) {
        firstEndTime = endTime;
        secondStartTime = moment(auxTime + " " + day.secondOpen, "YYYY-MM-DD HH:mm");
        endTime = moment(auxTime + " " + day.secondCloses, "YYYY-MM-DD HH:mm");
        acrossShifts = true;
      }
      // Now that I have set all my times. I need to write the array and check if I need to also write next days array. 
      start = startTime.format('HH:mm');
      //if my times end on the next day then I need to generate the array for next day and limit todays endtime to midnight.
      end = endTime.format('HH:mm');
      if (startTime > endTime || acrossShifts && secondStartTime > endTime || end == "00:00") {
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
    let now = this.generalProvider.getCalculatedTime();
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

  checkChangedIntervals(old, resto) {
    return (resto.open != old.open) || (resto.open24Hours != old.open24Hours) || (resto.disableBookings != old.disableBookings) || (resto.bookingMinTime != old.bookingMinTime) || (resto.bookingMaxTime != old.bookingMaxTime) || (resto.secondShift != old.secondShift) || (resto.secondShift && resto.secondOpen != old.secondOpen)
      || (resto.secondShift && resto.secondCloses != old.secondCloses) || (resto.firstOpen != old.firstOpen) || (resto.firstCloses != old.firstCloses) || (resto.bookingGuestQty != old.bookingGuestQty);
  }

  checkChangesInSchedules(old, resto) {
    let result = false;
    if (old.daysSchedule) {
      if (resto.daysSchedule) {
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
    } else {
      return true;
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
    if (prevResto.availability && !restaurant.availability) return true;
    return false;
  }

  updateIntervals(storeId, intervalsArray) {
    let intervals = { intervals: JSON.parse(JSON.stringify(intervalsArray)) };
    return this.afs.doc('intervals/' + storeId).set(intervals);
  }
  getIntervalsOnce(storeId) {
    let interval;
    const db = firebase.firestore();
    const doc = db.collection('intervals').doc(storeId);
    return new Promise((resolve, reject) => {
      doc.get().then(doc => {
        interval = doc.data().intervals;
        resolve(interval);
      });
    });
  }

  randomise(min, max) {
    return Math.floor(Math.random() * (max - min)) + min;
  }


  searchInIntervals(intervalsArray, dateToCheck, hourStart, hourEnd, store, qty, pos) {
    let startInterval;
    //makes sure the algorithm found the time
    startInterval = false;
    let length = intervalsArray.length;
    let storeBookingGuestQty;
    if (store.daysSchedule[pos].bookingGuestQty) {
      storeBookingGuestQty = Number(store.daysSchedule[pos].bookingGuestQty);
    } else {
      storeBookingGuestQty = Number(store.bookingGuestQty);
    }
    for (let i = 0; i < length; i++) {
      if ((intervalsArray[i].hour >= hourStart && intervalsArray[i].hour < hourEnd && hourEnd > hourStart) || (intervalsArray[i].hour >= hourStart && hourEnd < hourStart)) {
        startInterval = true;
        if (intervalsArray[i].dateBooks && intervalsArray[i].dateBooks.length > 0) {
          if (!this.checkDatesOfDateBooks(storeBookingGuestQty, intervalsArray[i].dateBooks, dateToCheck, qty)) {
            return false;
          }
        } else {
          intervalsArray[i].dateBooks = [];
          if (storeBookingGuestQty - qty >= 0) {
            intervalsArray[i].dateBooks.push({ date: dateToCheck, qty: storeBookingGuestQty - qty })
          } else {
            return false;
          }
        }
        //if the for loop continues but already checked all my hours and found them, return array
      } else if (startInterval && intervalsArray[i].hour >= hourEnd && hourEnd > hourStart) {
        return intervalsArray;
      }
    }
    //if the algorithm found the time once and the loop ended without toruble, it returns the arrray
    if (startInterval) {
      return intervalsArray;
    } else {
      return false;
    }
  }

  getCancelIntervals(intervalsArray, dateToCheck, hourStart, hourEnd, store, qty) {
    for (let int of intervalsArray) {
      if (int.hour >= hourStart && int.hour < hourEnd) {
        if (int.dateBooks && int.dateBooks.length > 0) {
          this.addToDateBooks(int.dateBooks, dateToCheck, store, qty);
        } else {
          int.dateBooks = [];
        }
      } else if (int.hour >= hourEnd) {
        return intervalsArray;
      }
    }
    return intervalsArray;
  }

  beforeNow(dateToCheck: String, hourStart: String) {
    const now = this.generalProvider.getCalculatedTime()
    const currentDay = now.format('YYYY-MM-DD');
    const currentTime = now.format('HH:mm');
    return currentDay === dateToCheck && currentTime > hourStart ? true : false;
  }

  checkIfItFits(intervalsArray, dateToCheck, hourStart, hourEnd, store, qty, pos, amountOfIntervals) {
    let timesLooped = 0;
    let length = intervalsArray.length;
    let storeBookingGuestQty;
    let momentChecking;
    let momentCheckingNextInInterval;
    let momentCheckingNextInSequence;
    if (store.daysSchedule[pos].bookingGuestQty) {
      storeBookingGuestQty = Number(store.daysSchedule[pos].bookingGuestQty);
    } else {
      storeBookingGuestQty = Number(store.bookingGuestQty);
    }
    for (let i = 0; i < length; i++) {
      momentChecking = moment(dateToCheck + " " + intervalsArray[i].hour);
      if (momentChecking >= hourStart || timesLooped > 0) {
        if (intervalsArray[i + 1]) {
          momentCheckingNextInSequence = moment(dateToCheck + " " + intervalsArray[i].hour).add(15, 'minutes');
          momentCheckingNextInInterval = moment(dateToCheck + " " + intervalsArray[i + 1].hour);
          if (momentCheckingNextInInterval < momentChecking) {
            momentCheckingNextInInterval.add(1, 'days');
          }
          momentCheckingNextInInterval = momentCheckingNextInInterval.format('YYYY-MM-DD HH:mm');
          momentCheckingNextInSequence = momentCheckingNextInSequence.format('YYYY-MM-DD HH:mm');
          if (momentCheckingNextInInterval == momentCheckingNextInSequence) {
            if (!this.checkDatesOfDateBooksNoAdd(storeBookingGuestQty, intervalsArray[i].dateBooks, dateToCheck, qty)) {
              return false;
            }
          } else {
            return false;
          }
          timesLooped++;
          if (timesLooped > 0 && timesLooped >= amountOfIntervals) {
            return true;
          }
        } else if (timesLooped > 0 && timesLooped < amountOfIntervals) {
          return false;
        }
      }
    }
    //if the algorithm found the time once and the loop ended without toruble, it returns the arrray
    return timesLooped >= amountOfIntervals;
  }

  addToDateBooks(date, dateToCheck, store, qty) {
    for (let i = 0; i < date.length; i++) {
      if (date[i].date == dateToCheck) {
        date[i].qty = date[i].qty + Number(qty);
        return true;
      }
    }
    date.push({ date: dateToCheck, qty: Number(store.daysSchedule[moment(dateToCheck).day()].bookingGuestQty) })
    return true;
  }

  checkDatesOfDateBooks(storeBookingGuestQty, date, dateToCheck, qty) {
    for (let i = 0; i < date.length; i++) {
      if (date[i].date == dateToCheck) {
        date[i].qty = date[i].qty - qty;
        return date[i].qty >= 0;
      } else if (date[i].date > dateToCheck) {
        date.splice(i, 0, { date: dateToCheck, qty: Number(storeBookingGuestQty) - qty })
        return true;
      }
    }
    date.push({ date: dateToCheck, qty: Number(storeBookingGuestQty) - qty })
    return true;
  }

  checkDatesOfDateBooksNoAdd(storeBookingGuestQty, date, dateToCheck, qty) {
    for (let i = 0; i < date.length; i++) {
      if (date[i].date == dateToCheck) {
        return (date[i].qty - qty) >= 0;
      } else if (date[i].date > dateToCheck) {
        return true;
      }
    }
    return true;
  }

  checkIfBookingsAreStillValid(resto, reasons) {
    return new Promise<any>((resolve, reject) => {
      this.getAllFutureBookings(resto.id).then(async res => {
        let bookings: any = res;
        let length = bookings.length;
        if (!bookings || length == 0) {
          resolve(null);
        }
        for (let book of bookings) {
          await this.evaluateSpecificBooking(book, resto, reasons).catch(err=>{
            reject(err);
          })
        }
        resolve(null);
      });
    });
  }
  //PROBAR QUE PASA CUANDO MARCO EL DIA CERRADO, DUPLICA EL COSTO DE INTERVALOS 
  //O LO HACE BIEN??? QUE ONDA? 
  evaluateSpecificBooking(book, resto, reasons) {
    return new Promise<any>((resolve, reject) => {
      let date = moment(book.bookingDate);
      let bookDateSimple = moment(book.bookingDate, 'YYYY-MM-DD').format('YYYY-MM-DD');
      // let today = this.generalProvider.getCalculatedTime().format('YYYY-MM-DD');
      let evaluateIsClosedDay;
      let today = this.generalProvider.getCalculatedTime().format('YYYY-MM-DD');
      evaluateIsClosedDay = today == bookDateSimple && !resto.availability
      if (!evaluateIsClosedDay) {
        let aux = this.storeProvider.getCurrent().closedDaysCalendar;
        if(aux) evaluateIsClosedDay = aux.find(date => {
          return moment(date, 'YYYY-MM-DD').format('YYYY-MM-DD') == bookDateSimple;
        });
      } 
      if (!evaluateIsClosedDay) {
        return this.createBookingTransaction(date, book.guestQuantity, this.storeProvider.getCurrent()).then(res => {
          resolve(null);
        }, err => {
          resolve(this.refundAndCancel(book));
        });
      } else {
        resolve(this.refundAndCancel(book));
      }
    });
  }

  refundAndCancel(book) {
    
    let sub = this.getAdminById(this.userId).take(1).subscribe(async user => {
      try{
        if(user.isSuperUser) await this.checkPassword();
        return new Promise<any>((resolve, reject) => {
          this.paymentProvider.refundBooking(book.id).then(res => {
            this.cancelBooking(book, 'el restaurante estara cerrado').then(res => {
              resolve(null);
            });
          }).catch(err=>{
            reject(err);
          })
        })
      } catch (error) {
        if(error != "cancel")
          return Swal({
            type: 'error',
            title: error,
            heightAuto: false
          });
      }
      sub.unsubscribe();
    });
  }

  async checkPassword() {
    const res = await Swal({
      title: 'Ingrese contraseña',
      input: 'password',
      showCancelButton: true,
      cancelButtonText: 'Cancelar',
      heightAuto: false
    });
    if(!res.dismiss){
      if (!res.value) throw 'Ingrese contraseña';
      return await this.settingsProvider.checkPassword(res.value, 'discountCreation');
    }else throw "cancel"
  }

  createBookingTransaction(date, guestQuantity, store) {
    const documentReference = this.afs.doc<Interval>('intervals/' + store.id);
    // running the transaction
    return firebase.firestore().runTransaction(t => {
      return t.get(documentReference.ref)
        .then(doc => {
          let intervalsArray = doc.data().intervals;
          let dateOnly = moment(date).format('YYYY-MM-DD');
          let tomorroDateOnly = moment(date).add(1, 'day').format('YYYY-MM-DD');
          let hourStart = moment(date).format('HH:mm');
          let dayOFweek = moment(date).day();
          let dateEnd = moment(date).add(store.stay, 'minutes');
          let hourEnd = dateEnd.format('HH:mm');
          let dayTomorrow = this.commonCodeProvider.getTomorrow(dayOFweek);
          let interval = intervalsArray[dayOFweek]
          let intervalTom = intervalsArray[dayTomorrow];
          let intervalToCheck;
          let res2;
          let amountOfIntervals = store.stay / INTERVAL_MINUTES;
          if (interval) {
            interval = this.commonCodeProvider.cloneArray(interval.day);
            intervalToCheck = this.commonCodeProvider.cloneArray(intervalsArray[dayOFweek].day);
          } else {
            throw "booked";
          }
          if (intervalTom) {
            intervalTom = this.commonCodeProvider.cloneArray(intervalTom.day);
            intervalToCheck = this.commonCodeProvider.concatIntervalArray(intervalToCheck, intervalTom, amountOfIntervals, dateOnly);
          }
          if (this.checkIfItFits(intervalToCheck, dateOnly, date, dateEnd, store, guestQuantity, dayOFweek, amountOfIntervals)) {
            if (this.commonCodeProvider.checkIfIneedToAddOneDay(hourStart, hourEnd)) {
              if (intervalTom && interval[interval.length - 1].hour == TWENTY_THREE_FORTY_FIVE && intervalTom[0].hour == ZERO_HOURS) {
                res2 = this.searchInIntervals(intervalTom, tomorroDateOnly, ZERO_HOURS, hourEnd, store, guestQuantity, dayOFweek)
                hourEnd = TWENTY_FOUR;
              } else {
                throw "booked";
              }
            }
            if (interval) {
              let res = this.searchInIntervals(interval, dateOnly, hourStart, hourEnd, store, guestQuantity, dayOFweek);
              if (res) {
                intervalsArray[dayOFweek].day = JSON.parse(JSON.stringify(res));
                if (res2) {
                  intervalsArray[dayTomorrow].day = JSON.parse(JSON.stringify(res2));
                }
                t.update(documentReference.ref, {
                  intervals: intervalsArray,
                });
              } else {
                throw "booked";
              }
            } else {
              throw "booked";
            }
          } else {
            throw "booked";
          }
        });
    })
  }

  cancelBookingTransaction(date, guestQuantity) {
    const documentReference = this.afs.doc<Interval>('intervals/' + this.storeProvider.getCurrent().id);
    // running the transaction
    return firebase.firestore().runTransaction(t => {
      return t.get(documentReference.ref)
        .then(doc => {
          let intervalsArray = doc.data().intervals;
          let dateOnly = date.format('YYYY-MM-DD');
          let tomorroDateOnly = moment(date).add(1, 'day').format('YYYY-MM-DD');
          let hourStart = date.format('HH:mm');
          let dayOFweek = date.day();
          let dateEnd = moment(date).add(this.storeProvider.getCurrent().stay, 'minutes');
          let hourEnd = dateEnd.format('HH:mm');
          let dayTomorrow = this.commonCodeProvider.getTomorrow(dayOFweek);
          let interval = intervalsArray[dayOFweek]
          let intervalTom = intervalsArray[dayTomorrow];
          let res2;
          if (interval) {
            interval = interval.day
          } else {
            return;
          }
          if (intervalTom) {
            intervalTom = intervalTom.day;
          }
          if (hourEnd < hourStart) {
            if (intervalTom && interval[interval.length - 1].hour == "23:45" && intervalTom[0].hour == "00:00") {
              res2 = this.getCancelIntervals(intervalTom, tomorroDateOnly, '00:00', hourEnd, this.storeProvider.getCurrent(), guestQuantity)
              hourEnd = '24:00';
            }
          }
          if (interval) {
            let res = this.getCancelIntervals(interval, dateOnly, hourStart, hourEnd, this.storeProvider.getCurrent(), guestQuantity);
            intervalsArray[dayOFweek].day = JSON.parse(JSON.stringify(res));
            if (res2) {
              intervalsArray[dayTomorrow].day = JSON.parse(JSON.stringify(res2));
            }
            t.update(documentReference.ref, {
              intervals: intervalsArray,
            });
          }
        });
    })
  }

}
