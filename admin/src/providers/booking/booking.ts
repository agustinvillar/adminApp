import { Injectable } from '@angular/core';
import { AngularFirestore, AngularFirestoreCollection } from "angularfire2/firestore";
import { Bookings } from "../../models/bookings";
import { BookingsCalendar } from '../../models/bookingsCalendar';
import { Store } from '../../models/store';
import { BookingIntervals } from '../../models/bookingIntervals';
import moment from 'moment';
import { Events } from 'ionic-angular';
import firebase from 'firebase';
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
  private firstArrayLenght: number;
  private intervals: Array<BookingIntervals>;
  private timeFitsSplit: boolean;
  private missing: number;

  constructor(public afs: AngularFirestore, public events: Events) {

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
    return this.afs.doc('bookings/' + bookingId).update({ 'bookingState': 'cancelada' });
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

  add(store: Store, bookingDate: any, bookingHour: string, guestQuantity: number, observations: string, userId: string, manualBooking: boolean, userPhone: string, userEmail: string) {
    let now = moment();
    let orders = [];
    let bookingDateFormatted = moment(bookingDate.dateObj, moment.ISO_8601).format("YYYY-MM-DD HH:mm");
    let createdAt = moment(now.format(), moment.ISO_8601).format("DD-MM-YYYY HH:mm");
    return this.afs.collection<Bookings>('bookings').add({
      bookingDate: bookingDateFormatted,
      bookingHour: bookingHour,
      bookingNumber: this.randomise(10000, 99999),
      guestQuantity: Number(guestQuantity),
      bookingObservations: observations,
      userId: userId,
      bookingState: 'creada',
      createdAt: createdAt,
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
        rating: store.rating,
        updatedAt: store.updatedAt,
        stay: store.stay,
        services: store.services,
        disableBookings: store.disableBookings,
      },
      orders: orders,
      manualBooking: manualBooking,
      userPhone: userPhone,
      userEmail: userEmail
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

  confirmBooking(bookingId) {
    return this.afs.doc('bookings/' + bookingId).update({ 'bookingState': 'aceptada' });
  }

  //TODO:: Esto no puede ser asi... tiene que ser un estado "eliminada", que filtre por eso... se ve luego
  deleteBooking(bookingId) {
    return this.afs.doc('bookings/' + bookingId).update({
      bookingState: "eliminada"
    });
  }

  setBookingTable(bookingId, tableId) {
    return this.afs.doc('bookings/' + bookingId).update({ 'table': tableId });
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
    let today = moment();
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

}
