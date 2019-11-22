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
  private intervalArray: Array<string>;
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

  getCustomerByIdFromBooking(id) {
    return this.afs.doc<Customer>('customers/' + id).valueChanges();
  }

  add(store: Store, bookingDate: any, bookingHour: string, guestQuantity: number, observations: string,
    manualBooking: boolean, userPhone: string, userEmail: string, userName: string) {
    let now = moment(moment(), 'YYYY-MM-DD HH:mm');
    let orders = [];
    let bookingDateFormatted = moment(bookingDate.dateObj, "YYYY-MM-DD").format("YYYY-MM-DD");
    let bookingDateHour = moment(bookingDateFormatted + " " + bookingHour, "YYYY-MM-DD HH:mm").format("YYYY-MM-DD HH:mm");
    let status = 'creada';
    this.tableBook = null;
    return new Promise<any>((resolve, reject) => {
      status = Enums.bookingStatus.Aceptada;
      try {
        this.generalProvider.getServerIncremental().then(incremental => {
          this.occuppyTableTransaction(bookingDateHour, guestQuantity, store, incremental,true).then(res => {
            if (this.tableBook) {
              resolve(this.addBook(store, bookingDate, bookingHour, guestQuantity, observations, status, manualBooking, userPhone, userEmail, userName));
            }
          });
        });
      } catch (err) {
        reject(err);
      }
    });
  }

  freeTableTransaction(date, tableNum, store: Store, incremental) {
    const documentReference = this.afs.doc<Store>('stores/' + store.id);
    // running the transaction
    return firebase.firestore().runTransaction(t => {
      return t.get(documentReference.ref)
        .then(doc => {
          let store = doc.data();
          if(date){
            store.tables[tableNum - 1].bookingDates = store.tables[tableNum - 1].bookingDates.filter(d => d != date);
          }
          store.tables[tableNum - 1].isBusy = false;
          store.tables[tableNum - 1].hasMovement = false;
          store.tables[tableNum - 1].hasWaiter = false;
          t.update(documentReference.ref, {
            updatedAt: incremental,
            tables: store.tables,
          });
        });
    });
  }
  occuppyAnyTableTransaction(date, guestQuantity, store: Store, incremental) {
    const documentReference = this.afs.doc<Store>('stores/' + store.id);
    // running the transaction
    return firebase.firestore().runTransaction(t => {
      return t.get(documentReference.ref)
        .then(doc => {
          let store = doc.data();
          let result = this.checkUntilAllTables(moment(date), store, guestQuantity);
          if (result) {
            let table = this.bookTableForDate(date, guestQuantity, guestQuantity, store);
            if (table) {
              store.tables[table.numberId - 1].isBusy = true;
              t.update(documentReference.ref, {
                updatedAt: incremental,
                tables: store.tables,
              });
            } else {
              console.log("tables already booked for: " + date);
              throw "tables already booked for: " + date;
            }

          } else {
            console.log("tables already booked for: " + date);
            throw "tables already booked for: " + date;
          }
        });
    });
  }

  occuppyTableTransaction(date, numberId, store: Store, incremental, mov) {
    const documentReference = this.afs.doc<Store>('stores/' + store.id);
    // running the transaction
    return firebase.firestore().runTransaction(t => {
      return t.get(documentReference.ref)
        .then(doc => {
          let store = doc.data();
          if(mov){
            let result = this.checkSpecificTable(store.tables[numberId -1],moment(date),store);
            if (result) {
              let table = this.bookSpecificTableForDate(date,store,store.tables[numberId -1])
              if (table) {
                store.tables[numberId - 1].isBusy = true;
                t.update(documentReference.ref, {
                  updatedAt: incremental,
                  tables: store.tables,
                });
              } else {
                console.log("tables already booked for: " + date);
                throw "tables already booked for: " + date;
              }
  
            } else {
              console.log("tables already booked for: " + date);
              throw "tables already booked for: " + date;
            }
          }else{
            store.tables[numberId - 1].isBusy = true;
            t.update(documentReference.ref, {
              updatedAt: incremental,
              tables: store.tables,
            });
          }
        });
    });
  }

  openTableTrasaction(store, numberId, hasWaiter, time, date) {
    const documentReference = this.afs.doc<Store>('stores/' + store.id);
    // running the transaction
      return firebase.firestore().runTransaction(t => {
        return t.get(documentReference.ref)
          .then(doc => {
            let store = doc.data();
              let result = this.checkSpecificTable(store.tables[numberId -1],moment(date),store);
              if (result) {
                let table = this.bookSpecificTableForDate(date,store,store.tables[numberId -1])
                if (table && !store.tables[numberId - 1].isBusy) {
                  store.tables[numberId - 1].isBusy = true;
                  store.tables[numberId - 1].hasMovement = true;
                  store.tables[numberId - 1].hasWaiter = hasWaiter;
                  t.update(documentReference.ref, {
                    updatedAt: Date.now(),
                    tables: store.tables,
                  });
                } else {
                  console.log("tables already booked for: " + date);
                  throw "tables already booked for: " + date;
                }
              } else {
                console.log("tables already booked for: " + date);
                throw "tables already booked for: " + date;
              }
          });
      });
  }

  changeTableTransaction(date, store: Store, tableNumChange, tableNumOriginal, incremental) {
    const documentReference = this.afs.doc<Store>('stores/' + store.id);
    // running the transaction
    return firebase.firestore().runTransaction(t => {
      return t.get(documentReference.ref)
        .then(doc => {
          let store = doc.data();
          let result = this.checkSpecificTable(store.tables[tableNumChange - 1], date, store);
          if (result) {
            let table = this.bookSpecificTableForDate(date, store, store.tables[tableNumChange - 1]);
            let res = this.getCancelArray(store.tables[tableNumOriginal - 1].bookingDates, date);
            store.tables[tableNumOriginal - 1].bookingDates = res;
            store.tables[tableNumChange - 1].isBusy = true;
            store.tables[tableNumChange - 1].hasMovement = true;
            store.tables[tableNumChange - 1].hasWaiter = store.tables[tableNumOriginal - 1].hasWaiter;
            store.tables[tableNumOriginal - 1].isBusy = false;
            store.tables[tableNumOriginal - 1].hasMovement = false;
            store.tables[tableNumOriginal - 1].hasWaiter = false;
            if (table) {
              t.update(documentReference.ref, {
                updatedAt: incremental,
                tables: store.tables,
              });
            } else {
              console.log("tables already booked for: " + date);
              throw "tables already booked for: " + date;
            }

          } else {
            console.log("tables already booked for: " + date);
            throw "tables already booked for: " + date;
          }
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

  getCancelArray(tableArray, time) {
    if (tableArray.length == 1 && time.format('YYYY-MM-DD HH:mm') == tableArray[0]) {
      return [];
    }
    tableArray = tableArray.filter(hour => {
      return  hour != time.format('YYYY-MM-DD HH:mm')
    });
    return tableArray;
  }

  deleteTimeTransaction(store, time, tableId) {
    const documentReference = this.afs.doc<Store>('stores/' + store.id);
    // running the transaction
    return firebase.firestore().runTransaction(t => {
      return t.get(documentReference.ref)
        .then(doc => {
          let store = doc.data();
          let res = this.getCancelArray(store.tables[tableId - 1].bookingDates, time)
          if (res) {
            store.tables[tableId - 1].bookingDates = res;
            t.update(documentReference.ref, {
              updatedAt: Date.now(),
              tables: store.tables,
            });
          } else {
            throw "nothing to delete";
          }
        });
    });
  }

  checkSpecificTable(table, time, store) {
    if ((!table.bookingDates || table.bookingDates.length == 0 || this.searchAvailabilityInTimeArray(table.bookingDates, time, store.stay))) {
      this.tableBook = table;
      return true;
    }
    return false;
  }

  checkAffected(tableArray, pos, time, stay) {
    if (pos >= 0 && pos < tableArray.length) {
      let evaluateTime = moment(tableArray[pos], 'YYYY-MM-DD HH:mm');
      return Math.abs(evaluateTime.diff(time, 'minutes', true)) >= stay;
    }
    return true;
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
    if(store.open24Hours){
      console.log('perra barata');
      return true;
    }
    if (store.closes < store.open) {
      endTime.add(1, 'day');
    }

    var maxTime = endTime.subtract(store.openTableMargin, 'minutes');
    var resultOpen = date.diff(startTime, 'minutes', true);
    var resultEnd = maxTime.diff(date, 'minutes', true);

    return (resultOpen > 0 && resultEnd > 0) || (resultOpen2 > 0 && resultEnd2 > 0);
  }

  checkIfDateIsValid(store, date) {
    let closedDate;
    if (store.closedDays && store.closedDays.length != 0) {
      for (let day of store.closedDays) {
        closedDate = moment(day.day).format('YYYY-MM-DD')
        if (closedDate == date.format('YYYY-MM-DD')) {
          return false;
        }
      }
    }
    return this.checkIfDateIsWithinStoreTime(store, date);
  }

  checkIfBookingsAreStillValid(resto){
    this.getAllFutureBookings(resto.id).then(res =>{
      let bookings:any = res;
      let bookDate;
      for(let book of bookings){
        bookDate = moment(book.bookingDate, 'YYYY-MM-DD HH:mm');
       if(!this.checkIfDateIsValid(resto,bookDate)) {
        //delete the hour
        try{ 
          this.deleteTimeTransaction(resto,  bookDate, book.tableNumber).then(suc => {
          this.cancelBooking(book.id);
          }, err => {
            console.log("enter in then err")
          })
        }catch(err){
          console.log("enter in catch err")
        }
       }
      }
      this.setStoreEditing(resto.id, false);
      this.events.publish("finishedBatch");
    });
  }

  checkUntilAllTables(time, store, capacity) {
    for (let table of store.tables) {
      if (table.capacity == capacity && (!table.bookingDates || table.bookingDates.length == 0 || this.searchAvailabilityInTimeArray(table.bookingDates, time, store.stay))) {
        this.tableBook = table;
        return true;
      }
    }
    this.tableBook = null;
    return false;
  }
  searchAvailabilityInTimeArray(tableArray, time, stay) {
    let evaluateTime;
    let closest = this.findClosestTimeInArray(tableArray, time, 0, tableArray.length);
    if (closest && closest.hour) {
      let isAffected = Math.abs(closest.hour.diff(time, 'minutes', true)) >= stay;
      isAffected = isAffected && this.checkAffected(tableArray, closest.pos - 1, time, stay);
      return isAffected && this.checkAffected(tableArray, closest.pos + 1, time, stay);
    }
    return true;
  }

  bookTableForDate(date, guestQuantity, quantity, store) {
    let flag;
    let diff;
    let dateBook;
    let dateTable;
    let insertPos;
    let time;
    dateBook = moment(date);
    let dateFormat = dateBook.format("YYYY-MM-DD HH:mm");
    for (let table of store.tables) {
      flag = true;
      if (table.capacity == quantity) {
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
            return table;
          }
        } else {
          table.bookingDates = [];
          table.bookingDates.push(dateFormat);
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
      this.firstArrayLenght = this.intervals.length;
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
    this.intervalArray.push(currentTime.format("HH:mm"));
    while (dateEndTime.diff(currentTime, 'minutes', true) > intervalLengthMinutes) {
      let nextTime = currentTime.add(intervalLengthMinutes, "minutes");
      this.intervalArray.push(currentTime.format("HH:mm"));
      currentTime = nextTime;
    }
    return this.intervalArray;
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

  getNotAcceptedBookings(storeId, book) {
    let bookingN;
    const db = firebase.firestore();
    const collection = db.collection('bookings');
    let query = collection.where('store.id', '==', storeId).where('bookingState', '==', Enums.bookingStatus.Creada);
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
    if (book.bookingState == Enums.bookingStatus.Creada || book.bookingState == undefined) {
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
