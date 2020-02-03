import { ErrorLog } from './../../models/errorlog';
import { Injectable } from '@angular/core';
import { AngularFirestore, AngularFirestoreCollection } from "angularfire2/firestore";
import { AlertController, Events } from 'ionic-angular';
import { Store } from "../../models/store";
import { ItemProvider } from "../../providers/item/item";
import { BookingProvider } from '../../providers/booking/booking';
import { Item } from "../../models/item";
import { Table } from "../../models/table";
import { CategoryStore } from "../../models/categoryStore";
import { Observable } from 'rxjs/Observable';
import { Promotions } from '../../models/promotions';
import firebase from 'firebase';
import { RestoCloseReasons } from '../../models/restoCloseReasons';
import moment from 'moment';
import Swal from 'sweetalert2';
import { GeneralProvider } from '../API/general/general';
import { Bookings } from '../../models/bookings';
import { LogProvider } from '../log/log';
import * as Enums from '../../app/enums';
import { BlacklistedCustomer } from '../../models/blacklistedCustomer';
import { BehaviorSubject } from 'rxjs';
import { CommonCodeProvider } from '../common-code/common-code';
import { Order } from '../../models/order';
import { TakeAwayOpening } from '../../models/takeAwayOpening';

/*
  Generated class for the StoreProvider provider.

  See https://angular.io/guide/dependency-injection for more info on providers
  and Angular DI.
*/
@Injectable()
export class StoreProvider {
  private storeId: string;
  private storesCollection: AngularFirestoreCollection<Store>;
  private currentStore: Store;
  tableSubject: BehaviorSubject<Array<Table>> = new BehaviorSubject<Array<Table>>([]);
  storeSubject: BehaviorSubject<Store> = new BehaviorSubject<Store>(null);;
  private reasonsCollection: AngularFirestoreCollection<RestoCloseReasons>;
  stores: Observable<Store[]>;
  defaultcategoryStore: CategoryStore = {
    categoryId: '',
    itemCount: 0,
    itemActiveCount: 0,
    name: '',
    promotions: [],
    storeId: '',
    thumbnail: ''
  }
  store: Store;

  constructor(public afs: AngularFirestore, public itemProvider: ItemProvider, public alertCtrl: AlertController,
    public events: Events, public bookingProvider: BookingProvider,
    public generalProvider: GeneralProvider, public commonCodeProvider: CommonCodeProvider,
    public logProvider: LogProvider) {
    this.storesCollection = afs.collection<Store>('stores');
    this.stores = this.storesCollection.valueChanges();
    this.store = this.getCurrent();
  }

  all() {
    return this.afs.collection<Store>('stores/').snapshotChanges().map(actions => {
      return actions.map(a => {
        const data = a.payload.doc.data() as Store;
        const id = a.payload.doc.id;
        return { id, ...data };
      });
    });
  }

  init(storeId, isSuperUser) {
    this.afs.doc<Store>('stores/' + storeId).valueChanges().subscribe(store => {
      store.id = storeId;
      this.setCurrent(store);
      this.events.publish('GotStore', store);
      this.tableSubject.next(store.tables);
      this.storeSubject.next(store);
    });
  }

  removePhoto(photo) {
    return this.generalProvider.getServerIncremental().then(time => {
      let removeIndex = this.currentStore.photos.map(function(photo) { return photo; })
        .indexOf(photo);
      this.currentStore.photos.splice(removeIndex, 1);
      return this.update(this.currentStore);
    })
  }
  updatePhotos(store) {
    return this.afs.doc('stores/' + store.id).update({
      photos: store.photos,
    });
  }
  getStore(id) {
    let store;
    const db = firebase.firestore();
    const doc = db.collection('stores').doc(id);
    return new Promise((resolve, reject) => {
      doc.get().then(doc => {
        store = doc.data();
        store.id = doc.id;
        resolve(store);
      });
    });
  }

  add(store: Store) {
    return this.generalProvider.getServerIncremental().then(time => {
      store.updatedAt = time;
      return this.storesCollection.add(store);
    });
  }

  addStoreClose(restoCloseReasons: RestoCloseReasons) {
    restoCloseReasons.id = moment.now().toString();
    restoCloseReasons.storeId = this.currentStore.id;
    restoCloseReasons.storeName = this.currentStore.name;
    return this.afs.doc('StoreManualClosing/' + restoCloseReasons.id).set(restoCloseReasons);
  }

  addCategoryStore(categoryStore: CategoryStore) {
    let store = this.currentStore;
    categoryStore.storeId = store.id;
    store.categoryStore.push(categoryStore);
    return this.afs.doc('stores/' + store.id).update(store)
  }

  getCategories() {
    return this.currentStore.categoryStore;
  }

  getTables() {
    return this.currentStore.tables;
  }
  getPromotions() {
    return this.currentStore.promotions;
  }
  getFreeTables() {
    let tables = [];
    for (let i = 0; i < this.currentStore.tables.length; i++) {
      if (!this.currentStore.tables[i].isBusy) {
        tables.push(this.currentStore.tables[i].numberId);
      }
    }
    return tables;
  }

  addTable(table: Table) {
    return this.generalProvider.getServerIncremental().then(time => {
      this.currentStore.updatedAt = time;
      table.qrCode = "https://www.menoo.com.uy/download.html?" + btoa(this.currentStore.id + "_" + table.numberId + "_" + false);
      this.currentStore.tables.push(table);
      this.currentStore.tables.sort((n1, n2) => n1.numberId - n2.numberId);
      return this.update(this.currentStore);
    });
  }

  addPromotion(promotion: Promotions) {
    return this.generalProvider.getServerIncremental().then(time => {
      promotion.id = time;
      this.currentStore.updatedAt = time;
      this.currentStore.promotions.push(promotion);
      this.currentStore.hasActivePromotions = true;
      return this.update(this.currentStore);
    });
  }

  categoryExists(category: CategoryStore) {
    return this.currentStore.categoryStore.find(e => e.name === category.name)
  }

  addItem(category: CategoryStore, item: Item) {
    if (!this.categoryExists(category)) {
      this.addCategoryStore(category);
    }
    item.categoryId = category.categoryId;
    item.storeId = this.storeId;
    this.itemProvider.add(item);
  }


  removeTable(table: Table) {
    return this.generalProvider.getServerIncremental().then(time => {
      this.currentStore.updatedAt = time;
      let removeIndex = this.currentStore.tables.map(function(table) { return table.numberId; })
        .indexOf(table.numberId);
      if ((removeIndex + 1) < this.currentStore.tables.length) {
        Swal({
          type: 'info',
          title: 'Borrar Mesa',
          html: 'Si continúa, se borrara esta mesa y todas las de un número mayor' +
            '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsAccept" type="button" role="button"" class="customSwalBtnRed">' + 'Aceptar' + '</button>' +
            '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsCancel" type="button" role="button"" class="customSwalBtnRed">' + 'Cancelar' + '</button>',
          showCancelButton: false,
          showConfirmButton: false,
        });
        let btn = document.getElementById("btnGiveOptionsAccept");
        btn.addEventListener("click", (e: Event) => {
          this.currentStore.tables.splice(removeIndex, (this.currentStore.tables.length - removeIndex));
          this.currentStore.tables.sort((n1, n2) => n1.numberId - n2.numberId);
          this.update(this.currentStore);
          Swal.close();
        });
        let btn2 = document.getElementById("btnGiveOptionsCancel");
        btn2.addEventListener("click", (e: Event) => {
          Swal.close();
        })
      }
      else {
        this.currentStore.tables.splice(removeIndex, 1);
        this.currentStore.tables.sort((n1, n2) => n1.numberId - n2.numberId);
        return this.update(this.currentStore);
      }
    });
  }

  removePromotion(promotion: Promotions) {
    return this.generalProvider.getServerIncremental().then(time => {
      if (this.currentStore.promotions.length < 2) {
        this.currentStore.updatedAt = time;
        let removeIndex = this.currentStore.promotions.map(function(promotion) { return promotion.id; })
          .indexOf(promotion.id);
        this.currentStore.promotions.splice(removeIndex, 1);
        this.currentStore.hasActivePromotions = false;
        return this.update(this.currentStore);
      }
      else {
        this.currentStore.updatedAt = time;
        let removeIndex = this.currentStore.promotions.map(function(promotion) { return promotion.id; })
          .indexOf(promotion.id);
        this.currentStore.promotions.splice(removeIndex, 1);
        return this.update(this.currentStore);
      }
    });
  }

  updateTable(table: Table) {
    return this.generalProvider.getServerIncremental().then(time => {
      this.currentStore.updatedAt = time;
      this.currentStore.tables = this.currentStore.tables.filter(obj => obj.numberId !== table.numberId);
      this.currentStore.tables.push(table);
      this.currentStore.tables.sort((n1, n2) => n1.numberId - n2.numberId);
      return this.update(this.currentStore);
    });
  }

  updatePromotion(promotion: Promotions) {
    return this.generalProvider.getServerIncremental().then(time => {
      this.currentStore.updatedAt = time;
      this.currentStore.promotions = this.currentStore.promotions.filter(obj => obj.id !== promotion.id);
      this.currentStore.promotions.push(promotion);
      return this.update(this.currentStore);
    });
  }

  removeCategory(category: CategoryStore) {
    this.currentStore.categoryStore = this.currentStore.categoryStore.filter(obj => obj.categoryId !== category.categoryId);
    return this.update(this.currentStore);
  }

  update(store: Store) {
    return new Promise<any>((resolve, reject) => {
      this.generalProvider.getServerIncremental().then(time => {
        store.updatedAt = time;
        store.isEditing = true;
        if (store.customDates) {
          store.customDates = JSON.parse(JSON.stringify(store.customDates));
        }
        if (store.daysSchedule) {
          store.daysSchedule = JSON.parse(JSON.stringify(store.daysSchedule));
        }
        if (store.intervalsArray) {
          store.intervalsArray = JSON.parse(JSON.stringify(store.intervalsArray));
        }
        let show = store;
        let id = store.id;
        let show2 = store.customDates;
        resolve(this.afs.doc('stores/' + store.id).update(store));
      });
    });
  }

  addPendingTable(store, tf) {
    const documentReference = this.afs.doc<Store>('stores/' + store.id);
    // running the transaction
    return firebase.firestore().runTransaction(t => {
      return t.get(documentReference.ref)
        .then(doc => {
          let store = doc.data();
          tf.pending = true;
          store.pendingFamilies.push(tf);
          t.update(documentReference.ref, {
            pendingFamilies: store.pendingFamilies
          });
        });
    });
  }
  updateExtras(store) {
    return this.afs.doc('stores/' + store.id).update({
      extras: store.extras,
    });
  }
  updateBlacklist(blacklist: Array<BlacklistedCustomer>) {
    let store = this.getCurrent();
    store.blacklist = blacklist;
    return new Promise<any>((resolve, reject) => {
      this.generalProvider.getServerIncremental().then(time => {
        store.updatedAt = time;
        resolve(this.afs.doc('stores/' + store.id).update(store));
      });
    });
  }

  updateTableNotification(store: Store, tableNum: number, incre) {
    const documentReference = this.afs.doc<Store>('stores/' + store.id);
    // running the transaction
    return firebase.firestore().runTransaction(t => {
      return t.get(documentReference.ref)
        .then(doc => {
          let store = doc.data();
          store.tables[tableNum - 1].notification = false;
          t.update(documentReference.ref, {
            updatedAt: incre,
            tables: store.tables,
          });
        });
    });
  }

  updateCategoryStore(store: Store) {
    return this.afs.doc('stores/' + store.id).update({
      categoryStore: store.categoryStore
    });
  }

  resolvePending(pendingMov) {
    const documentReference = this.afs.doc<Store>('stores/' + pendingMov.storeId);
    // running the transaction
    firebase.firestore().runTransaction(t => {
      // returning the transaction function
      return t.get(documentReference.ref)
        .then(doc => {
          const store = doc.data();
          let pendingFam = store.pendingFamilies.filter((fam) => {
            return fam.id != pendingMov.id;
          });
          pendingFam.push(pendingMov);
          t.update(documentReference.ref, {
            pendingFamilies: pendingFam
          });
        });
    }).then(res => {
    },
      err => {
        console.error(err)
      }
    );
  }

  setStoreAvailability(available: boolean) {
    this.currentStore.hasAvailability = available
    return this.afs.doc('stores/' + this.currentStore.id).update(this.currentStore);
  }

  checkStoreAvailability() {
    let hasAvailability = false;
    for (let i = 0; i < this.currentStore.tables.length; i++) {
      if (!this.currentStore.tables[i].isBusy) {
        hasAvailability = true;
      }
    }
    this.setStoreAvailability(hasAvailability);
  }

  setCurrent(store: Store) {
    this.currentStore = store;
    this.events.publish("StoreUpdated", store);
  }

  getCurrent() {
    return this.currentStore;
  }
  getStoreById(id) {
    let store;
    const db = firebase.firestore();
    const collection = db.doc('stores/' + id);

    return new Promise((resolve, reject) => {
      collection.get().then(doc => {
        store = doc.data();
        store.id = doc.id;
        resolve(store);
      });
    });
  }

  get(id: string) {
    return this.afs.doc<Store>('stores/' + id).valueChanges();
  }


  /* 
  SCRIPT
  UPDATE 'isActive = true' a todos los items
  UPDATE 'itemActiveCount = itemCount' a todas las categoryStore de todas las stores
  */
  isActiveBatchUpdate() {
    console.log('--------- START BATCH UPDATE isActive ------------')

    console.log('--------- START items update ------------')
    firebase.firestore().collection('items').get().then(resp => {
      let batch = this.afs.firestore.batch();

      resp.docs.forEach(userDocRef => {
        batch.update(userDocRef.ref, { 'isActive': true });
      })
      batch.commit().catch(err => console.error(err));

    })
    console.log('--------- END items update ------------')

    console.log('--------- START categoryStores update ------------')
    firebase.firestore().collection('stores').get().then(resp => {
      let batch = this.afs.firestore.batch();

      resp.docs.forEach(userDocRef => {
        if (userDocRef.data().categoryStore !== undefined) {
          let store;
          let storeId = userDocRef.data().id;
          this.get(storeId).take(1).subscribe(st => {
            store = st;
            if (store !== null) {
              store.categoryStore.forEach(category => {
                if (Object.prototype.toString.call(category) === '[object Object]') {
                  category.itemActiveCount = category.itemCount;
                }
              })
              this.updateCategoryStore(store);
            }
          });
        }
      })
    })
    console.log('--------- END categoryStores update ------------')

    console.log('--------- END BATCH UPDATE isActive ------------')
  }
  //NEW BOOKING MODULE 
  tableBusyTransactionTrasaction(store, numberId, busy) {
    const documentReference = this.afs.doc<Store>('stores/' + store.id);
    // running the transaction
    return firebase.firestore().runTransaction(t => {
      return t.get(documentReference.ref)
        .then(doc => {
          let store = doc.data();
          store.tables[numberId - 1].isBusy = busy;
          store.tables[numberId - 1].hasMovement = false;
          store.tables[numberId - 1].hasWaiter = false;
          t.update(documentReference.ref, {
            updatedAt: Date.now(),
            tables: store.tables,
          });
        });
    });
  }

  createBookingTransaction(date, guestQuantity, storeId) {
    const documentReference = this.afs.doc<Store>('stores/' + storeId);
    // running the transaction
    return firebase.firestore().runTransaction(t => {
      return t.get(documentReference.ref)
        .then(doc => {
          let store = doc.data();
          let dateOnly = date.format('YYYY-MM-DD');
          let hourStart = date.format('HH:mm');
          let dateEnd = date.add(store.stay, 'minutes');
          let hourEnd = dateEnd.format('HH:mm');
          let dayOFweek = date.day();
          let interval = store.intervalsArray[dayOFweek - 1]
          let intervalTom = store.intervalsArray[dayOFweek];
          let res2;
          if (interval) {
            interval = interval.day
          } else {
            throw "booked";
          }
          if (intervalTom) {
            intervalTom = intervalTom.day;
          }
          if (hourEnd < hourStart) {
            if (intervalTom && interval[interval.length - 1].hour == "23:45" && intervalTom[0].hour == "00:00") {
              res2 = this.searchInIntervals(intervalTom, dateOnly, '00:00', hourEnd, store, guestQuantity)
              hourEnd = '24:00';
            } else {
              throw "booked";
            }
          }
          if (interval) {
            let res = this.searchInIntervals(interval, dateOnly, hourStart, hourEnd, store, guestQuantity);
            if (res) {
              store.intervalsArray[dayOFweek - 1].day = JSON.parse(JSON.stringify(res));
              if (res2) {
                store.intervalsArray[dayOFweek].day = JSON.parse(JSON.stringify(res2));
              }
              t.update(documentReference.ref, {
                intervalsArray: store.intervalsArray,
              });
            } else {
              throw "booked";
            }
          } else {
            throw "booked";
          }
        });
    })
  }

  cancelBookingTransaction(date, guestQuantity, storeId) {
    const documentReference = this.afs.doc<Store>('stores/' + storeId);
    // running the transaction
    return firebase.firestore().runTransaction(t => {
      return t.get(documentReference.ref)
        .then(doc => {
          let store = doc.data();
          let dateOnly = date.format('YYYY-MM-DD');
          let hourStart = date.format('HH:mm');
          let dateEnd = date.add(store.stay, 'minutes');
          let hourEnd = dateEnd.format('HH:mm');
          let dayOFweek = date.day();
          let interval = store.intervalsArray[dayOFweek - 1]
          let intervalTom = store.intervalsArray[dayOFweek];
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
              res2 = this.getCancelIntervals(store.intervalsArray[dayOFweek].day, dateOnly, '00:00', hourEnd, store, guestQuantity)
              hourEnd = '24:00';
            }
          }
          if (interval) {
            let res = this.getCancelIntervals(interval, dateOnly, hourStart, hourEnd, store, guestQuantity);
            store.intervalsArray[dayOFweek - 1].day = JSON.parse(JSON.stringify(res));
            if (res2) {
              store.intervalsArray[dayOFweek].day = JSON.parse(JSON.stringify(res2));
            }
            t.update(documentReference.ref, {
              intervalsArray: store.intervalsArray,
            });
          }
        });
    })
  }

  setTableStateTransaction(numberId, store: Store, incremental, isBusy) {
    const documentReference = this.afs.doc<Store>('stores/' + store.id);
    // running the transaction
    return firebase.firestore().runTransaction(t => {
      return t.get(documentReference.ref)
        .then(doc => {
          let store = doc.data();
          store.tables[numberId - 1].isBusy = isBusy;
          t.update(documentReference.ref, {
            updatedAt: incremental,
            tables: store.tables,
          });
        });
    });
  }

  addBooking(store: Store, bookingDate: any, bookingHour: string, guestQuantity: number, observations: string,
    manualBooking: boolean, userPhone: string, userEmail: string, userName: string) {
    let now = moment(moment(), 'YYYY-MM-DD HH:mm');
    let orders = [];
    let bookingDateFormatted = moment(bookingDate.dateObj, "YYYY-MM-DD").format("YYYY-MM-DD");
    let bookingDateHour = moment(bookingDateFormatted + " " + bookingHour, "YYYY-MM-DD HH:mm");
    let status = Enums.bookingStatus.Aceptada;
    return new Promise<any>((resolve, reject) => {
      try {
        this.generalProvider.getServerIncremental().then(incremental => {
          this.createBookingTransaction(bookingDateHour, guestQuantity, store.id).then(res => {
            resolve(this.addBook(store, bookingDate, bookingHour, guestQuantity, observations, status, manualBooking, userPhone, userEmail, userName, incremental));
          });
        });
      } catch (err) {
        this.generalProvider.getServerIncremental().then(time => {
          let errors: ErrorLog = {
            error: err,
            date: time,
            userId: this.store.id,
            page: "StoreProvider",
            function: "addBooking L503",
            module: "adminApp"
          }
          this.logProvider.addError(
            errors
          )
          this.generalProvider.logErrors(errors).then(res => {
            return true;
          });
          this.generalProvider.sendErrorViaEmail(errors).then(res => {
            return true;
          });
        });
        reject(err);
      }
    });
  }
  addBook(store: Store, bookingDate: any, bookingHour: string, guestQuantity: number, observations: string, status: string
    , manualBooking: boolean, userPhone: string, userEmail: string, userName: string, incremental) {
    let orders = [];
    let bookingDateFormatted = moment(bookingDate.dateObj, "YYYY-MM-DD").format("YYYY-MM-DD");
    let bookingDateHour = moment(bookingDateFormatted + " " + bookingHour, "YYYY-MM-DD HH:mm").format("YYYY-MM-DD HH:mm");
    let createdAt = moment(moment().format(), moment.ISO_8601).format("DD-MM-YYYY HH:mm");
    return this.afs.collection<Bookings>('bookings').add({
      userId: "",
      bookingDate: bookingDateHour,
      bookingHour: bookingHour,
      bookingNumber: this.randomise(10000, 99999),
      guestQuantity: Number(guestQuantity),
      bookingObservations: observations,
      bookingState: status,
      updatedAt: incremental,
      createdAt: incremental,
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
      orders: orders,
      manualBooking: manualBooking,
      userPhone: userPhone,
      userEmail: userEmail,
      userName: userName
    });
  }

  randomise(min, max) {
    return Math.floor(Math.random() * (max - min)) + min;
  }

  checkIfBookingsAreStillValid(resto, reasons) {
    return new Promise<any>((resolve, reject) => {
      this.bookingProvider.getAllFutureBookings(resto.id).then(res => {
        let bookings: any = res;
        let book;
        let bookDate;
        let length = bookings.length;
        if (!bookings || length == 0) {
          resolve();
        }
        for (let i = 0; i < length; i++) {
          book = bookings[i];
          bookDate = moment(book.bookingDate, 'YYYY-MM-DD HH:mm');
          this.evaluateSpecificBooking(bookDate, book, resto, reasons).then(res => {
            if (i == length - 1) {
              resolve();
            }
          });
        }
      });
    });
  }

  evaluateSpecificBooking(bookDate, book, resto, reasons) {
    return new Promise<any>((resolve, reject) => {
      let date =  moment(book.bookingDate);
      let bookDateSimple = moment(book.bookingDate, 'YYYY-MM-DD').format('YYYY-MM-DD');
      let bookDayNum = moment(book.bookingDate, 'YYYY-MM-DD').day();
      let today = moment(moment(), 'YYYY-MM-DD').format('YYYY-MM-DD');
      let interval = resto.intervalsArray[bookDayNum - 1]
      let intervalTom = resto.intervalsArray[bookDayNum];
      let hourStart = date.format('HH:mm');
      let dateEnd = date.add(resto.stay, 'minutes');
      let hourEnd = dateEnd.format('HH:mm');
      let res = true;
      let res2 = true;
      let flag = false;
      let evaluateIsClosedDay = resto.customDates.find(day => {
        return !day.state && day.date == bookDateSimple;
      });
      let day;
      evaluateIsClosedDay = evaluateIsClosedDay || (today == bookDateSimple && !resto.availability);
      for (let i = 0; i < 7; i++) {
        day = resto.daysSchedule[i];
        if (!evaluateIsClosedDay && i == bookDayNum - 1) {
          if (day.open && !day.disableBookings) {
            if (hourEnd < hourStart) {
              if (intervalTom && interval[interval.length - 1].hour == "23:45" && intervalTom[0].hour == "00:00") {
                res2 = this.searchInIntervals(intervalTom, bookDateSimple, '00:00', hourEnd, resto, book.guestQuantity)
                hourEnd = '24:00';
                flag = true;
              }
            }
            if (interval) {
              let res = this.searchInIntervals(interval, bookDateSimple, hourStart, hourEnd, resto, book.guestQuantity);
              if (res) {
                if (flag && !res2) {
                  evaluateIsClosedDay = true;
                }
              }else{
                evaluateIsClosedDay = true;
              }
            }
          } else {
            evaluateIsClosedDay = true;
          }
        }
      }
      if (evaluateIsClosedDay) {
        this.cancelBookingTransaction(bookDate, book.guestQuantity, book.store.id);
        resolve(this.bookingProvider.cancelBooking(book, reasons));
      } else {
        this.createBookingTransaction(bookDate, book.guestQuantity, book.store.id).then(res => {
          resolve();
        }, err => {
          this.cancelBookingTransaction(bookDate, book.guestQuantity, book.store.id)
          resolve(this.bookingProvider.cancelBooking(book, reasons));
        });
      }
    });
  }

  searchInIntervals(intervalsArray, dateToCheck, hourStart, hourEnd, store, qty) {
    if (Number(store.bookingQty) - qty >= 0) {
      let startInterval;
      //makes sure the algorithm found the time
      startInterval = false;
      let length = intervalsArray.length;
      let qtyTwo = 0;
      let qtyFour = 0;
      let storeTableOfTwo;
      let storeTableOfFour;
      let dayPos = moment(dateToCheck).day() - 1;
      for (let i = 0; i < length; i++) {
        if ((intervalsArray[i].hour >= hourStart && intervalsArray[i].hour < hourEnd && hourEnd > hourStart) || (intervalsArray[i].hour >= hourStart && hourEnd < hourStart)) {
          startInterval = true;
          if (qty > 2) {
            if (qty == 3) {
              qtyFour = 1;
            } else {
              qtyFour = qty / 4;
              qtyTwo = qty % 4;
            }
          } else {
            qtyTwo = 1;
          }
          if (intervalsArray[i].dateBooks && intervalsArray[i].dateBooks.length > 0) {
            if (!this.checkDatesOfDateBooks(storeTableOfTwo, storeTableOfFour, intervalsArray[i].dateBooks, dateToCheck, qtyTwo, qtyFour)) {
              return false;
            }
          } else {
            if (store.daysSchedule[dayPos].tableOfTwoQty) {
              storeTableOfTwo = Number(store.daysSchedule[dayPos].tableOfTwoQty);
            }
            if (store.daysSchedule[dayPos].tableOfFourQty) {
              storeTableOfFour = Number(store.daysSchedule[dayPos].tableOfFourQty);
            }
            if (!storeTableOfTwo) {
              storeTableOfTwo = store.tableOfTwoQty;
            }
            if (!storeTableOfFour) {
              storeTableOfFour = store.tableOfFourQty;
            }
            intervalsArray[i].dateBooks = [];
            intervalsArray[i].dateBooks.push({ date: dateToCheck, qtyTwo: storeTableOfTwo - qtyTwo, qtyFour: storeTableOfFour - qtyFour })
          }
          //if the for loop continues but already checked all my hours and found them, return array
        } else if (startInterval && intervalsArray[i].hour >= hourEnd && hourEnd > hourStart) {
          return intervalsArray;
        }
        //if the time is past 12 and the store continues inmediately, concat the time on the next day
        if (hourEnd < hourStart && i == length - 1 && intervalsArray[i].hour == '23:45' && intervalsArray[0].hour == "00:00") {
          i = 0;
          hourStart = '00:00'
          dateToCheck = moment(dateToCheck, 'YYYY-MM-DD').add(1, 'day').format('YYYY-MM-DD');
          //if the time can not fit fully return 
        } else if ((intervalsArray[i].hour < hourEnd && startInterval) && (!intervalsArray[i + 1] || moment(intervalsArray[i].hour, 'HH:mm').add(15, 'minutes').format('HH:mm') != intervalsArray[i + 1].hour)) {
          return false;
        }
      }
      //if the algorithm found the time once and the loop ended without toruble, it returns the arrray
      if (startInterval) {
        return intervalsArray;
      } else {
        return false;
      }
    } else {
      return false;
    }
  }

  getCancelIntervals(intervalsArray, dateToCheck, hourStart, hourEnd, store, qty) {
    let qtyTwo;
    let qtyFour;
    qtyTwo = 0;
    qtyFour = 0;
    if (qty > 2) {
      if (qty == 3) {
        qtyFour = 1;
      } else {
        qtyFour = qty / 4;
        qtyTwo = qty % 4;
      }
    } else {
      qtyTwo = 1;
    }
    for (let int of intervalsArray) {
      if (int.hour >= hourStart && int.hour < hourEnd) {
        if (int.dateBooks && int.dateBooks.length > 0) {
          this.addToDateBooks(int.dateBook, dateToCheck, store, qtyTwo, qtyFour);
        } else {
          int.dateBooks = [];
        }
      } else if (int.hour >= hourEnd) {
        return intervalsArray;
      }
    }
    return intervalsArray;
  }

  getAvailableIntervals(intervalsArray, dateToCheck, hourStart, hourEnd, store, qty) {
    if (Number(store.bookingQty) - qty >= 0) {
      for (let int of intervalsArray) {
        if (int.hour >= hourStart && int.hour < hourEnd) {
          if (int.dateBook && int.dateBooks.length > 0) {
            if (!this.checkIfItFits(int.dateBook, dateToCheck, qty,store)) {
              return false;
            }
          }
        } else if (int.hour >= hourEnd) {
          return true;
        }
      }
    }
    return true;
  }

  beforeNow(dateToCheck: String, hourStart: String) {
    const now = moment();
    const currentDay = now.format('YYYY-MM-DD');
    const currentTime = now.format('HH:mm');
    return currentDay === dateToCheck && currentTime > hourStart ? true : false;
  }

  checkIfItFits(date, dateToCheck, qty, store) {
    let storeTableOfTwo;
    let storeTableOfFour;
    let qtyTwo = 0;
    let qtyFour = 0;
    if (qty > 2) {
      if (qty == 3) {
        qtyFour = 1;
      } else {
        qtyFour = qty / 4;
        qtyTwo = qty % 4;
      }
    } else {
      qtyTwo = 1;
    }
    for (let i = 0; i < date.length; i++) {
      if (date[i].date == dateToCheck) {
        if (store.daysSchedule[i].tableOfTwoQty) {
          storeTableOfTwo = Number(store.daysSchedule[i].tableOfTwoQty);
        } else {
          storeTableOfTwo = store.tableOfTwoQty;
        }
        if (store.daysSchedule[i].tableOfFourQty) {
          storeTableOfFour = Number(store.daysSchedule[i].tableOfFourQty);
        } else {
          storeTableOfFour = store.tableOfFourQty;
        }
        return storeTableOfTwo - qtyTwo >= 0 && storeTableOfFour - qtyFour >= 0;
      } else if (date[i].date > dateToCheck) {
        return true;
      }
    }
    return true;
  }


  addToDateBooks(date, dateToCheck, store, qtyTwo, qtyFour) {
    let i = (moment(dateToCheck).day() - 1);
    for (let i = 0; i < date.length; i++) {
      if (date[i].date == dateToCheck) {
        date[i].qtyTwo = date[i].qtyTwo + qtyTwo;
        date[i].qtyFour = date[i].qtyFour + qtyFour;
        return true;
      } else if (date[i].date > dateToCheck) {
        date.splice(i, 0, { date: dateToCheck, qtyTwo: Number(store.daysSchedule[i].tableOfTwoQty) - qtyTwo, qtyFour: Number(store.daysSchedule[i].tableOfFourQty) - qtyFour })
        return true;
      }
    }
    date.push({ date: dateToCheck, qtyTwo: Number(store.daysSchedule[i].tableOfTwoQty) - qtyTwo, qtyFour: Number(store.daysSchedule[i].tableOfFourQty) - qtyFour })
    return true;
  }

  checkDatesOfDateBooks(storeTableOfTwo, storeTableOfFour, date, dateToCheck, qtyTwo, qtyFour) {
    let i = (moment(dateToCheck).day() - 1);
    for (let i = 0; i < date.length; i++) {
      if (date[i].date == dateToCheck) {
        date[i].qtyTwo = storeTableOfTwo - qtyTwo;
        date[i].qtyFour = storeTableOfFour - qtyFour;
        return date[i].qtyTwo > 0 && date[i].qtyFour > 0;
      } else if (date[i].date > dateToCheck) {
        date.splice(i, 0, { date: dateToCheck, qtyTwo: Number(storeTableOfTwo) - qtyTwo, qtyFour: Number(storeTableOfFour) - qtyFour })
        return true;
      }
    }
    date.push({ date: dateToCheck, qtyTwo: Number(storeTableOfTwo) - qtyTwo, qtyFour: Number(storeTableOfFour) - qtyFour })
    return true;
  }

  setStoreEditing(storeId: string, editing: boolean) {
    return this.generalProvider.getServerIncremental().then(time => {
      return this.afs.doc('stores/' + storeId).update({
        isEditing: editing,
        updatedAt: time,
      });
    });
  }
  checkClosedDaysAndGeneratArray(store) {
    let closedDaysArray = new Array<Number>();
    if (store.daysSchedule && store.daysSchedule != "") {
      for (let i = 0; i < store.daysSchedule.length; i++) {
        this.evaluateAndPush(store.daysSchedule[i], closedDaysArray, i);
      }
    }
    return closedDaysArray;
  }

  evaluateAndPush(day, closedDaysArray, num) {
    if (!day.open) {
      num++;
      if (num == 7) num = 0;
      closedDaysArray.push(num);
    }
  }

  calculateOpenDays(store: Store) {
    return new Promise<any>((resolve, reject) => {
      this.generalProvider.getServerTime().then(time => {
        let today = moment(time, 'YYYY-MM-DD HH:mm');
        let todayNum = today.date();
        let daysLength = today.daysInMonth();
        let currentYear = today.year();
        let currentMonth = today.month() + 1;
        let nextMonth = currentMonth + 1;
        let _daysConfig = [];
        if (todayNum <= daysLength) {
          _daysConfig = this.generateDaysArrayForMonth(currentYear, currentMonth, daysLength, todayNum, store, _daysConfig, time);
        }
        if (currentMonth == 12) {
          nextMonth = 1;
          currentYear++;
        }
        let firstDayNextmonth = moment(currentYear + "-" + nextMonth + "-" + 1, 'YYYY-MM-DD');
        let daysLengthNextMonth = firstDayNextmonth.daysInMonth();
        _daysConfig = this.generateDaysArrayForMonth(currentYear, nextMonth, daysLengthNextMonth, 1, store, _daysConfig, time);
        resolve(_daysConfig);
      });
    });
  }

  generateDaysArrayForMonth(currentYear, currentMonth, monthLength, startDay, store, _daysConfig, time) {
    if (!store.availability) {
      _daysConfig.push(new Date(moment(time, 'YYYY-MM-DD HH:mm').format()));
    }
    let closedDay = this.checkClosedDaysAndGeneratArray(store);
    for (var i = startDay; i <= monthLength; i++) {
      let date = moment(currentYear + "-" + currentMonth + "-" + i + ' 08:00', 'YYYY-MM-DD HH:mm');
      if (closedDay && closedDay.length > 0) {
        for (let day of closedDay) {
          if (moment(date).day() == day) {
            _daysConfig.push(date.format('YYYY-MM-DD'));
          }
        }
        if (store.customDates) {
          for (let day of store.customDates) {
            if (moment(day.date).format("YYYY-MM-DD") == moment(date).format("YYYY-MM-DD")) {
              if (day.state) {
                _daysConfig = _daysConfig.filter(d => {
                  return d != day.date;
                });
              } else {
                _daysConfig = _daysConfig.filter(d => {
                  return d != day.date;
                });
                _daysConfig.push(date.format('YYYY-MM-DD'));
              }
            }
          }
        }
      }
    }
    return _daysConfig;
  }

  calculateOpenDaysForShowingCalendar(store: Store) {
    let today = moment();
    let todayNum = today.date();
    let daysLength = today.daysInMonth();
    let currentYear = today.year();
    let currentMonth = today.month() + 1;
    let nextMonth = currentMonth + 1;
    let _daysConfig = [];
    if (todayNum <= daysLength) {
      _daysConfig = this.generateDaysArrayForMonthForShowingCalendar(currentYear, currentMonth, daysLength, todayNum, store, _daysConfig);
    }
    if (currentMonth == 12) {
      nextMonth = 1;
      currentYear++;
    }
    let firstDayNextmonth = moment(currentYear + "-" + nextMonth + "-" + 1, 'YYYY-MM-DD');
    let daysLengthNextMonth = firstDayNextmonth.daysInMonth();
    return this.generateDaysArrayForMonthForShowingCalendar(currentYear, nextMonth, daysLengthNextMonth, 1, store, _daysConfig);
  }

  generateDaysArrayForMonthForShowingCalendar(currentYear, currentMonth, monthLength, startDay, store, _daysConfig) {
    let flag = true;
    if (!store.availability) {
      _daysConfig.push({
        date: new Date(moment().format()),
        disable: true
      })
    }
    let closedDay = this.checkClosedDaysAndGeneratArray(store);
    for (var i = startDay; i <= monthLength; i++) {
      let date = moment(currentYear + "-" + currentMonth + "-" + i + ' 08:00', 'YYYY-MM-DD HH:mm');
      if (closedDay && closedDay.length > 0) {
        for (let day of closedDay) {
          if (moment(date).day() == day) {
            flag = false;
            _daysConfig.push({
              date: date.toDate(),
              disable: true
            })
          }
        }
        if (flag) {
          _daysConfig.push({
            date: date.toDate(),
            disable: false
          })
        }
        flag = true;
      } else {
        _daysConfig.push({
          date: date.toDate(),
          disable: false
        })
      }
      if (store.customDates) {
        for (let day of store.customDates) {
          if (day.date == moment(date).format("YYYY-MM-DD")) {
            if (day.state) {
              _daysConfig = _daysConfig.filter(d => {
                return moment(d.date).format('YYYY-MM-DD') != day.date;
              });
              _daysConfig.push({
                date: date.toDate(),
                disable: true
              });
            } else {
              _daysConfig = _daysConfig.filter(d => {
                return moment(d.date).format('YYYY-MM-DD') != day.date;
              });
            }
          }
        }
      }
    }
    return _daysConfig;
  }

  checkIfIntrvalsContinueToNextDayAndConcatArray(intervalsToday, intervalsTomorrow) {
    let todayLength = intervalsToday.length;
    let lastToday = intervalsToday[todayLength - 1].hour;
    let firstTomorrow = intervalsTomorrow[0].hour;
    if (lastToday >= '23:45' && firstTomorrow == "OO:00") {
      return this.commonCodeProvider.concatArray(intervalsToday, intervalsTomorrow);
    }
    return null;
  }
  updateTakeAwayStatus(takeAwayOpeningId: string, status: Enums.orderStatus) {
    this.afs.collection<Order>('orders').ref.where('tableOpeningId', '==', takeAwayOpeningId).get().then(ordersSnapshot => {
      for (const orderSnapshot of ordersSnapshot.docs) {
        const order = orderSnapshot.data() as Order;
        order.status = status;
        order.updatedAt = Date.now();
        this.afs.collection('orders').doc(orderSnapshot.id).set(order);
      }
    });
  }
  updateCustomDates(store) {
    return this.afs.doc('stores/' + store.id).update({
      customDates: store.customDates,
    });
  }
}
