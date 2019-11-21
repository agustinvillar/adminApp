import { Injectable } from '@angular/core';
import { AngularFirestore, AngularFirestoreCollection } from "angularfire2/firestore";
import { Bookings } from "../../models/bookings";
import { Store } from '../../models/store';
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
import { Interval } from '../../models/interval';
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

  constructor(public afs: AngularFirestore, public events: Events, public soundsProvider: SoundsProvider,
    public generalProvider: GeneralProvider) {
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
        this.getCustomerByIdFromBooking(book.userId).subscribe(cus => {
          this.customer = cus;
        });
        this.get(book.store.id).subscribe(store => {
          this.store = store;
        });
        if (book.printed == undefined || book.printed == false) {
          if (this.store) {
            if (this.store.allowPrinting) {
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

  cancelBooking(bookingId) {
    return this.generalProvider.getServerIncremental().then(time => {
      return this.afs.doc('bookings/' + bookingId).update({
        bookingState: 'cancelada',
        updatedAt: time,
      });
    })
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

  bookSpecificTableForDate(date, store, table) {
    let flag;
    let diff;
    let dateBook;
    let dateTable;
    let insertPos;
    let time;
    dateBook = moment(date);
    let dateFormat = dateBook.format("YYYY-MM-DD HH:mm");
    flag = true
    if (table.bookingDates && table.bookingDates.length > 0) {
      insertPos = table.bookingDates.length;
      for (let i = 0; i < table.bookingDates.length; i++) {
        time = table.bookingDates[i];
        dateTable = moment(time);
        diff = dateTable.diff(dateBook, 'minutes', true);
        if (diff > 0) {
          insertPos = i;
          i = table.bookingDates.length;
        }
        if (Math.abs(diff) < store.stay) {
          flag = false;
        }
      }
      if (flag) {
        table.bookingDates.splice(insertPos, 0, dateFormat);
        return true;
      }
    } else {
      table.bookingDates = [];
      table.bookingDates.push(dateFormat);
      return true;
    }
  }

  findClosestTimeInArray(tableArray, time, start, finish) {
    let prevOne;
    let middleMinusOne;
    let nextOne;
    let diffMiddle;
    let diffNextOne;
    if (tableArray) {
      let roundedMiddle = Math.round(tableArray.length / 2);
      if (tableArray.length == 2) {
        middleMinusOne = moment(tableArray[0], 'YYYY-MM-DD HH:mm');
        nextOne = moment(tableArray[1], 'YYYY-MM-DD HH:mm');
        diffMiddle = middleMinusOne.diff(time, 'minutes', true);
        diffNextOne = nextOne.diff(time, 'minutes', true);
        if (diffMiddle > 0) {
          return { hour: middleMinusOne, pos: start };
        } else {
          return { hour: nextOne, pos: start + 1 };
        }
      } else {
        prevOne = moment(tableArray[roundedMiddle - 2], 'YYYY-MM-DD HH:mm');
        middleMinusOne = moment(tableArray[roundedMiddle - 1], 'YYYY-MM-DD HH:mm');
        nextOne = moment(tableArray[roundedMiddle], 'YYYY-MM-DD HH:mm');
        diffMiddle = middleMinusOne.diff(time, 'minutes', true);
        diffNextOne = nextOne.diff(time, 'minutes', true);
        if (diffMiddle > 0 && diffNextOne > 0) {
          return this.findClosestTimeInArray(tableArray.slice(0, roundedMiddle), time, start, Math.round(finish / 2));
        } else if (diffMiddle < 0 && diffNextOne < 0) {
          return this.findClosestTimeInArray(tableArray.slice(roundedMiddle, tableArray.length), time, Math.round(finish / 2), finish);
        } else {
          return { hour: middleMinusOne, pos: start + roundedMiddle - 1 };
        }
      }
    }
    return null;
  }


  checkIfDateIsWithinStoreTime(store, date) {
    var endTime = moment(store.closes, "YYYY-MM-DD HH:mm");
    var startTime = moment(store.open, "YYYY-MM-DD HH:mm");
    if (!store.openTableMargin) {
      store.openTableMargin = 60;
    }
    date.add(store.stay, 'minutes');
    var resultOpen2 = -1;
    var resultEnd2 = -1;
    if (store.secondShift) {
      var endTime2 = moment(store.secondCloses, "hh:mm");
      var startTime2 = moment(store.secondOpen, "hh:mm");

      var maxTime2 = endTime2.subtract(store.openTableMargin, 'minutes');
      resultOpen2 = date.diff(startTime2, 'minutes', true);
      resultEnd2 = maxTime2.diff(date, 'minutes', true);

      if (store.secondCloses < store.secondOpen) {
        endTime2.add(1, 'day');
      }
    }
    if (store.closes < store.open) {
      endTime.add(1, 'day');
    }

    var maxTime = endTime.subtract(store.openTableMargin, 'minutes');
    var resultOpen = date.diff(startTime, 'minutes', true);
    var resultEnd = maxTime.diff(date, 'minutes', true);

    return (resultOpen > 0 && resultEnd > 0) || (resultOpen2 > 0 && resultEnd2 > 0);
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
      bookingState: 'aceptada',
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
    this.intervalArray = [];
    if (store.open24Hours) {
      return this.generateIntervalsArray("00:00", "23:59", 15);
    } else {
      var endTime = moment(store.closes, "HH:mm");
      var maxTime = endTime.subtract(store.openTableMargin, 'minutes');
      this.generateIntervalsArray(store.open, maxTime.format("HH:mm"), 15);
      if (store.secondShift) {
        endTime = moment(store.secondCloses, "HH:mm");
        maxTime = endTime.subtract(store.openTableMargin, 'minutes');
        this.generateIntervalsArray(store.secondOpen, store.secondCloses, 15);
      }
    }
    return this.intervalArray;
  }

  generateIntervalsArray(startTime: string, endTime: string, intervalLengthMinutes: number) {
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
    this.intervalArray.push({ hour: currentTime.format("HH:mm"), dateBooks: [] });
    while (dateEndTime.diff(currentTime, 'minutes', true) > intervalLengthMinutes) {
      let nextTime = currentTime.add(intervalLengthMinutes, "minutes");
      this.intervalArray.push({ hour: currentTime.format("HH:mm"), dateBooks: [] });
      currentTime = nextTime;
    }
    return this.intervalArray;
  }
  getAllFutureBookingsForStore(storeId) {
    let now = moment(moment(), 'YYYY-MM-DD HH:mm');
    return this.afs.collection<Bookings>('bookings',
      ref => ref.where('store.id', '==', storeId).where('bookingState', '==', ('creada' || 'aceptada')).where('bookingDate', '>', now.format("YYYY-MM-DD")).orderBy('bookingDate', 'desc')).snapshotChanges().map(actions => {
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
    let query = collection.where('store.id', '==', storeId).where('bookingState', '==', 'aceptada');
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

  getNotAcceptedBookings(storeId, book) {
    let bookingN;
    const db = firebase.firestore();
    const collection = db.collection('bookings');
    let query = collection.where('store.id', '==', storeId).where('bookingState', '==', 'creada');
    return new Promise((resolve, reject) => {
      query.get().then(snapshot => {
        snapshot.forEach(doc => {
          bookingN = doc.data();
          bookingN.id = doc.id;
          book.push(bookingN);
        });
        resolve(book);
      });
    });
  }

  update(bookingId, printed: boolean) {
    return this.afs.doc<Bookings>('bookings/' + bookingId).update({
      printed: printed,
      updatedAt: Date.now(),
    });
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

  checkChangedBookingCalendar(old, resto) {
    let closedDay = true;
    if (old.closedDay && resto.closedDay) {
      closedDay = !this.arrayEquals(old.closedDay, resto.closedDay);
    } else if (!old.closedDay || !resto.closedDay) {
      closedDay = false;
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

  printBookings(book) {
    let customer = this.customer;
    let bookdate = moment(book.bookingDate).format('DD-MM-YYYY HH:mm:ss')
    if (book.bookingState == 'creada' || book.bookingState == undefined) {
      let printer = new Recta(this.store.printHostNumber, '1811');
      printer.open().then(function() {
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
