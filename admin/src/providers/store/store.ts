import { ErrorLog } from './../../models/errorlog';
import { Injectable } from '@angular/core';
import { AngularFirestore, AngularFirestoreCollection } from "angularfire2/firestore";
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
import { Events } from 'ionic-angular';
import { Neighbourhoods } from '../../models/neighbourhoods';
import { Interval } from '../../models/interval';
import { Extra } from '../../models/extra';
import { ZERO_HOURS, INTERVAL_MINUTES, QR_ACTION_OPEN_TABLE, MENOO_DOWNLOAD_URL, QR_ACTION_TAKE_AWAY_ON_DEMAND, ALPHA_NUMERIC_ALPHABET } from './../../providers/constants';
import { TWENTY_THREE_FORTY_FIVE } from './../../providers/constants';
import { TWENTY_FOUR } from './../../providers/constants';
import { CashConfirmation } from '../../models/cashConfirmation';
import { User } from '../../models/user';
import { ClosedTables } from '../../models/closedTables';
import { Market } from '../../models/market';
import { SettingProvider } from '../setting/setting';

@Injectable()
export class StoreProvider {
  private storeId: string;
  private storesCollection: AngularFirestoreCollection<Store>;
  private currentStore: Store;
  tableSubject: BehaviorSubject<Array<Table>> = new BehaviorSubject<Array<Table>>([]);
  storeSubject: BehaviorSubject<Store> = new BehaviorSubject<Store>(null);
  stores: Observable<Store[]>;
  defaultcategoryStore: CategoryStore = {
    categoryId: '',
    itemCount: 0,
    name: '',
    promotions: {
      name: '',
      discount: '0',
      activated: false
    },
    storeId: '',
    thumbnail: ''
  }
  store: Store;
  user: User;
  qrCodeImg: any;
  qrSubscription;
  public cashConfirmations: Array<CashConfirmation>;
  public cashConfirmationsSubject: BehaviorSubject<Array<CashConfirmation>> = new BehaviorSubject<Array<CashConfirmation>>([]);
  public closedTables: Array<ClosedTables>;
  public closedTablesSubject: BehaviorSubject<Array<ClosedTables>> = new BehaviorSubject<Array<ClosedTables>>([]);
  public marketSubject: BehaviorSubject<Array<Market>> = new BehaviorSubject<Array<Market>>([]);

  constructor(public afs: AngularFirestore, public itemProvider: ItemProvider,
    public events: Events, public bookingProvider: BookingProvider,
    public generalProvider: GeneralProvider, public commonCodeProvider: CommonCodeProvider,
    public logProvider: LogProvider, public settingsProvider: SettingProvider) {
    this.storesCollection = afs.collection<Store>('stores');
    this.stores = this.storesCollection.valueChanges();
    this.store = this.getCurrent();
    this.allMarkets().subscribe(res => {
      this.marketSubject.next(res);
    })
  }


  allConfirmationCash() {
    return this.afs.collection('cashConfirmations/' + this.storeId + '/cashConfirmations/', ref => ref.where('pending', '==', true)).snapshotChanges().map(actions => {
      return actions.map(a => {
        const data = a.payload.doc.data() as CashConfirmation;
        const id = a.payload.doc.id;
        return { id, ...data };
      });
    });
  }

  allClosedTables() {
    return this.afs.collection('closeTableConfirmations/', ref => ref.where('storeId', '==', this.storeId)).snapshotChanges().map(actions => {
      return actions.map(a => {
        const data = a.payload.doc.data() as ClosedTables;
        const id = a.payload.doc.id;
        return { id, ...data };
      });
    });
  }

  allMarkets() {
    return this.afs.collection<Market>('markets/').snapshotChanges().map(actions => {
      return actions.map(a => {
        const data = a.payload.doc.data() as Market;
        const id = a.payload.doc.id;
        return { id, ...data };
      });
    });
  }

  updateClosedTable(tableId) {
    let doc = this.afs.collection('closeTableConfirmations/', ref => ref.where('tableId', '==', tableId));
    doc.snapshotChanges().
      map(actions => actions.map(a => {
        const data = a.payload.doc.data();
        const id = a.payload.doc.id;
        return { id, ...data };
      })).subscribe(data => {
        this.afs.doc(`closeTableConfirmations/${data[0].id}`).update({ dismissed: true });
      })
  }

  getCashConfirmations() {
    return this.cashConfirmations;
  }

  getClosedTables() {
    return this.closedTables;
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

  init(storeId, isSuperUser, user) {
    this.storeId = storeId;
    this.user = user;
    this.afs.firestore.doc('stores/' + storeId).get().then(storeSnap => {
      if (!storeSnap.exists) {
        if (!isSuperUser) {
          this.events.publish('LogOut', 'El restaurante asociado al usuario no existe');
          return;
        }
      }
      this.afs.doc('stores/' + storeId).valueChanges().subscribe(res => {
        if (res) {
          let store: any = res;
          store.id = storeId;
          this.setCurrent(store);
          this.events.publish('GotStore', store);
          this.tableSubject.next(store.tables);
          this.storeSubject.next(store);
        } else {
          if (!isSuperUser) {
            this.events.publish('LogOut', 'El restaurante asociado al usuario no existe');
          }
        }
      })
      this.allConfirmationCash().subscribe(res => {
        this.cashConfirmations = res;
        this.cashConfirmationsSubject.next(res);
      });
      this.allClosedTables().subscribe(res => {
        this.closedTables = res;
        this.closedTablesSubject.next(res);
      })
    });
  }

  getStoreSubject() {
    return this.storeSubject;
  }

  removePhoto(photo) {
    return this.generalProvider.getServerIncremental().then(time => {
      let removeIndex = this.currentStore.photos.map(function(photo) { return photo; })
        .indexOf(photo);
      this.currentStore.photos.splice(removeIndex, 1);
      if (this.currentStore.services == undefined) {
        this.currentStore.services = [];
      }
      this.logProvider.addError({
        newStore: this.currentStore,
        storeId: this.getCurrent().id,
        userMail: this.user.email,
        timeStamp: new Date(),
        page: 'storepROVIDER removePhoto',
        time: this.generalProvider.getCalculatedTime().format('YYYY-MM-DD HH:mm'),
      });
      return this.updatePhotos(this.currentStore);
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

  getNeighbourhoods(storeCity) {
    let city;
    const db = firebase.firestore();
    const collection = db.collection('cities');
    let query = collection.where('name', '==', storeCity)
    return new Promise((resolve) => {
      query.get().then(snapshot => {
        snapshot.forEach(doc => {
          city = doc.data();
          city.id = doc.id;
        });
        resolve(city);
      });
    });
  }

  getCities() {
    let city;
    let cities = [];
    const db = firebase.firestore();
    const collection = db.collection('cities');
    return new Promise((resolve) => {
      collection.get().then(snapshot => {
        snapshot.forEach(doc => {
          city = doc.data().name;
          cities.push({
            id: doc.data().id,
            name: city
          });
        });
        resolve(cities);
      })
    })
  }


  add(store: Store) {
    return this.generalProvider.getServerIncremental().then(time => {
      store.updatedAt = time;
      return this.storesCollection.add(store);
    });
  }

  addStoreClose(restoCloseReasons: RestoCloseReasons) {
    restoCloseReasons.id = this.generalProvider.getCalculatedTime().toString();
    restoCloseReasons.storeId = this.currentStore.id;
    restoCloseReasons.storeName = this.currentStore.name;
    return this.afs.doc('StoreManualClosing/' + restoCloseReasons.id).set(restoCloseReasons);
  }

  addCategoryStore(categoryStore: CategoryStore) {
    const documentReference = this.afs.doc<Store>('stores/' + this.currentStore.id);
    // running the transaction
    return firebase.firestore().runTransaction(t => {
      return t.get(documentReference.ref)
        .then(doc => {
          let store = doc.data();
          store.id = doc.id;
          categoryStore.storeId = store.id;
          categoryStore.itemCount = 1;
          categoryStore.categoryId = categoryStore.id;
          store.categoryStore.push(categoryStore);
          if (this.currentStore.services == undefined) {
            store.services = [];
          }
          this.logProvider.addError({
            newStore: store,
            storeId: this.getCurrent().id,
            categoryStore: categoryStore,
            userMail: this.user.email,
            timeStamp: new Date(),
            page: 'storepROVIDER addCategoryStore',
            time: this.generalProvider.getCalculatedTime().format('YYYY-MM-DD HH:mm'),
          });
          t.update(documentReference.ref, {
            categoryStore: store.categoryStore,
          });
        });
    });
  }

  getCategories() {
    return this.currentStore.categoryStore;
  }

  getCustomCategoryById(categoryId: string) {
    let category: CategoryStore;
    category = this.currentStore.categoryStore.find(c => c.id == categoryId)
    return category;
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
    const documentReference = this.afs.doc<Store>('stores/' + this.storeId);
    // running the transaction
    return firebase.firestore().runTransaction(t => {
      return t.get(documentReference.ref)
        .then(async doc => {
          let store = doc.data();
          store.id = doc.id;
          store.updatedAt = Number(this.generalProvider.getCalculatedTime().toISOString());
          table.numberId = store.tables && store.tables.length > 0 ? ((store.tables[store.tables.length - 1]).numberId) + 1 : 0;
          table.qrCode = MENOO_DOWNLOAD_URL + QR_ACTION_OPEN_TABLE + "-" + btoa(store.id + "_" + table.numberId);
          await this.getImageFromService(table.qrCode);
          if (this.qrCodeImg) {
            table.qrCode = this.qrCodeImg;
          }
          store.tables.push(table);
          store.tables.sort((n1, n2) => n1.numberId - n2.numberId);
          t.update(documentReference.ref, {
            updatedAt: store.updatedAt,
            tables: store.tables,
          });
        });
    });
  }

  createImageFromBlob(image: Blob) {
    let reader = new FileReader();
    reader.addEventListener('load', () => {
      this.qrCodeImg = reader.result;
      this.qrSubscription.unsubscribe();
    }, false);
    if (image) {
      reader.readAsDataURL(image);
    }
  }

  getImageFromService(qrUrl) {
    this.qrSubscription = this.generalProvider.getImage(qrUrl).subscribe((data) => {
      this.createImageFromBlob(data);
    });
  }

  addMultipleTable(from?, to?, tableArray?) {
    const documentReference = this.afs.doc<Store>('stores/' + this.storeId);
    // running the transaction
    return firebase.firestore().runTransaction(t => {
      return t.get(documentReference.ref)
        .then(doc => {
          let store = doc.data();
          store.id = doc.id;
          store.updatedAt = Number(this.generalProvider.getCalculatedTime().toISOString());
          let table;
          if (from && to) {
            for (let i = from; i <= to; i++) {
              this.refactorTableAddMultiple(i, store);
            }
          } else {
            for (let t of tableArray) {
              this.refactorTableAddMultiple(t.num, store);
            }
          }
          store.tables.sort((n1, n2) => n1.numberId - n2.numberId);
          t.update(documentReference.ref, {
            updatedAt: store.updatedAt,
            tables: store.tables,
          });
        });
    });
  }

  refactorTableAddMultiple(numberToShow, store) {
    let table: any = {
      storeId: store.id,
      numberId: 1,
      numberToShow: numberToShow,
      isBusy: false
    }
    table.numberId = store.tables && store.tables.length > 0 ? ((store.tables[store.tables.length - 1]).numberId) + 1 : 0;
    table.qrCode = MENOO_DOWNLOAD_URL + QR_ACTION_OPEN_TABLE + "-" + btoa(store.id + "_" + table.numberId);
    store.tables.push(table);
  }

  updateTables(store) {
    this.afs.doc('stores/' + store.id).update({
      tables: store.tables,
    })
  }

  addPromotion(promotion: Promotions) {
    return this.generalProvider.getServerIncremental().then(time => {
      promotion.id = time;
      this.currentStore.updatedAt = time;
      this.currentStore.promotions.push(promotion);
      this.currentStore.hasActivePromotions = true;
      if (this.currentStore.services == undefined) {
        this.currentStore.services = [];
      }
      this.logProvider.addError({
        newStore: this.currentStore,
        storeId: this.getCurrent().id,
        userMail: this.user.email,
        timeStamp: new Date(),
        page: 'storepROVIDER updatePromotion',
        time: this.generalProvider.getCalculatedTime().format('YYYY-MM-DD HH:mm'),
      });
      return this.afs.doc('stores/' + this.currentStore.id).update({
        updatedAt: time,
        promotions: this.currentStore.promotions,
        hasActivePromotions: this.currentStore.hasActivePromotions,
      })
    });
  }

  categoryExists(category: CategoryStore) {
    return this.currentStore.categoryStore.find(
      e => e.categoryId == category.id || e.categoryId == category.categoryId || e.id == category.categoryId || e.id == category.id
    );
  }

  updateCustomCategoryStore(category: CategoryStore) {
    this.currentStore.categoryStore.forEach(cat => {
      if (cat.id === category.id && cat.customCategory) {
        cat = category;
        return;
      }
    });
    return this.updateCategoryStore(category);
  }

  addItem(category: CategoryStore, item: Item) {
    if (!this.categoryExists(category)) {
      this.addCategoryStore(category);
      this.currentStore.categoryStore.push(category);
      item.storeId = this.storeId;
      return this.itemProvider.add(item);
    }
    item.storeId = this.storeId;
    return this.itemProvider.add(item);
  }

  removeTable(table: Table) {
    const documentReference = this.afs.doc<Store>('stores/' + this.storeId);
    // running the transaction
    return firebase.firestore().runTransaction(t => {
      return t.get(documentReference.ref)
        .then(doc => {
          let store = doc.data();
          store.id = doc.id;
          store.updatedAt = Number(this.generalProvider.getCalculatedTime().toISOString());
          store.tables = store.tables.filter(t => {
            return t.numberId != table.numberId;
          });
          store.tables.sort((n1, n2) => n1.numberId - n2.numberId);
          t.update(documentReference.ref, {
            updatedAt: store.updatedAt,
            tables: store.tables,
          });
        });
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
        if (this.currentStore.services == undefined) {
          this.currentStore.services = [];
        }
        this.logProvider.addError({
          newStore: this.currentStore,
          storeId: this.getCurrent().id,
          userMail: this.user.email,
          timeStamp: new Date(),
          page: 'storepROVIDER removePromotion',
          time: this.generalProvider.getCalculatedTime().format('YYYY-MM-DD HH:mm'),
        });
        return this.afs.doc('stores/' + this.currentStore.id).update({
          updatedAt: time,
          promotions: this.currentStore.promotions,
          hasActivePromotions: this.currentStore.hasActivePromotions,
        })
      }
      else {
        this.currentStore.updatedAt = time;
        let removeIndex = this.currentStore.promotions.map(function(promotion) { return promotion.id; })
          .indexOf(promotion.id);
        this.currentStore.promotions.splice(removeIndex, 1);
        if (this.currentStore.services == undefined) {
          this.currentStore.services = [];
        }
        this.logProvider.addError({
          newStore: this.currentStore,
          storeId: this.getCurrent().id,
          userMail: this.user.email,
          timeStamp: new Date(),
          page: 'storepROVIDER removePromotion',
          time: this.generalProvider.getCalculatedTime().format('YYYY-MM-DD HH:mm'),
        });
        return this.afs.doc('stores/' + this.currentStore.id).update({
          updatedAt: time,
          promotions: this.currentStore.promotions,
          hasActivePromotions: this.currentStore.hasActivePromotions,
        })
      }
    });
  }

  setIsAlive(storeName) {
    return this.afs.collection('aliveStatus').doc(this.storeId).set({ lastLog: this.generalProvider.getCalculatedTime().toISOString(), storeName: storeName })
  }

  updateTable(table: Table) {
    const documentReference = this.afs.doc<Store>('stores/' + this.storeId);
    // running the transaction
    return firebase.firestore().runTransaction(t => {
      return t.get(documentReference.ref)
        .then(doc => {
          let store = doc.data();
          store.id = doc.id;
          store.updatedAt = Number(this.generalProvider.getCalculatedTime().toISOString());
          store.tables = store.tables.filter(t => {
            return t.numberId != table.numberId;
          });
          store.tables.push(table);
          store.tables.sort((n1, n2) => n1.numberId - n2.numberId);
          t.update(documentReference.ref, {
            updatedAt: store.updatedAt,
            tables: store.tables,
          });
        });
    });
  }

  updatePromotion(promotion: Promotions) {
    return this.generalProvider.getServerIncremental().then(time => {
      this.currentStore.updatedAt = time;
      this.currentStore.promotions = this.currentStore.promotions.filter(obj => { return obj.id !== promotion.id });
      this.currentStore.promotions.push(promotion);
      if (this.currentStore.services == undefined) {
        this.currentStore.services = [];
      }
      this.logProvider.addError({
        newStore: this.currentStore,
        storeId: this.getCurrent().id,
        userMail: this.user.email,
        timeStamp: new Date(),
        page: 'storepROVIDER updatePromotion',
        time: this.generalProvider.getCalculatedTime().format('YYYY-MM-DD HH:mm'),
      });
      return this.afs.doc('stores/' + this.currentStore.id).update({
        updatedAt: time,
        promotions: this.currentStore.promotions,
      })
    });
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
        resolve(this.afs.doc('stores/' + store.id).update(store));
      });
      if (store.services == undefined) {
        store.services = [];
      }
      this.logProvider.addError({
        newStore: store,
        storeId: store.id,
        userMail: this.user.email,
        timeStamp: new Date(),
        page: 'storeProvider',
        time: this.generalProvider.getCalculatedTime().format('YYYY-MM-DD HH:mm'),
      });
    }).catch(err => {
      throw err;
    })
  }

  updateExtras(store) {
    if (this.currentStore.services == undefined) {
      this.currentStore.services = [];
    }
    this.logProvider.addError({
      newStore: this.currentStore,
      storeId: this.getCurrent().id,
      userMail: this.user.email,
      timeStamp: new Date(),
      page: 'storepROVIDER updateExtras',
      time: this.generalProvider.getCalculatedTime().format('YYYY-MM-DD HH:mm'),
    });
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
        if (this.currentStore.services == undefined) {
          this.currentStore.services = [];
        }
        this.logProvider.addError({
          newStore: this.currentStore,
          storeId: this.getCurrent().id,
          userMail: this.user.email,
          timeStamp: new Date(),
          page: 'storepROVIDER updateBlacklist',
          time: this.generalProvider.getCalculatedTime().format('YYYY-MM-DD HH:mm'),
        });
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
          store.id = doc.id;
          let table = store.tables.find(t => {
            return t.numberId == tableNum;
          });
          table.notification = false;
          t.update(documentReference.ref, {
            updatedAt: incre,
            tables: store.tables,
          });
        });
    });
  }

  updateCategoryStore(category: CategoryStore) {
    const documentReference = this.afs.doc<Store>('stores/' + this.storeId);
    // running the transaction
    return firebase.firestore().runTransaction(t => {
      // returning the transaction function
      return t.get(documentReference.ref)
        .then(doc => {
          const store = doc.data();
          store.id = doc.id;
          store.categoryStore = store.categoryStore.filter(cat => {
            return !(category.id == cat.id || category.categoryId == cat.id) && cat.itemCount > 0;
          });
          store.categoryStore.push(category);
          if (store.services == undefined) {
            store.services = [];
          }
          this.logProvider.addError({
            newStore: store,
            storeId: this.getCurrent().id,
            updateCategoryStore: store.categoryStore,
            userMail: this.user.email,
            timeStamp: new Date(),
            page: 'storepROVIDER updateCategory',
            time: this.generalProvider.getCalculatedTime().format('YYYY-MM-DD HH:mm'),
          });
          t.update(documentReference.ref, {
            categoryStore: store.categoryStore,
          });
        });
    })
  }

  updateCategoryPending(category: CategoryStore) {
    const documentReference = this.afs.doc<Store>('stores/' + this.storeId);
    // running the transaction
    return firebase.firestore().runTransaction(t => {
      // returning the transaction function
      return t.get(documentReference.ref)
        .then(doc => {
          const store = doc.data();
          store.id = doc.id;
          store.categoryStore = store.categoryStore.filter(cat => {
            return !((category.id && category.id == cat.id) || category.categoryId == cat.id) && cat.itemCount > 0;
          });
          category.pendingItems ? category.pendingItems++ : category.pendingItems = 1;
          store.categoryStore.push(category);
          if (store.services == undefined) {
            store.services = [];
          }
          t.update(documentReference.ref, {
            categoryStore: store.categoryStore,
          });
        });
    })
  }

  removeCategory(category: CategoryStore) {
    const documentReference = this.afs.doc<Store>('stores/' + this.storeId);
    // running the transaction
    return firebase.firestore().runTransaction(t => {
      // returning the transaction function
      return t.get(documentReference.ref)
        .then(doc => {
          const store = doc.data();
          store.id = doc.id;
          store.categoryStore = store.categoryStore.filter(cat => {
            return category.id != cat.id;
          });
          if (store.services == undefined) {
            store.services = [];
          }
          this.logProvider.addError({
            newStore: store,
            storeId: this.getCurrent().id,
            updateCategoryStore: store.categoryStore,
            userMail: this.user.email,
            timeStamp: new Date(),
            page: 'storepROVIDER removeCategoryStore',
            time: this.generalProvider.getCalculatedTime().format('YYYY-MM-DD HH:mm'),
          });
          t.update(documentReference.ref, {
            categoryStore: store.categoryStore,
          });
        });
    })
  }

  updateCategoryStoreAll(store: Store) {
    if (store.services == undefined) {
      store.services = [];
    }
    this.logProvider.addError({
      newStore: store,
      storeId: store.id,
      userMail: this.user.email,
      timeStamp: new Date(),
      page: 'storepROVIDER updatecategoryStoreAll',
      time: this.generalProvider.getCalculatedTime().format('YYYY-MM-DD HH:mm'),
    });
    return this.afs.doc('stores/' + store.id).update({
      categoryStore: store.categoryStore
    });
  }

  setStoreAvailability(available: boolean) {
    this.currentStore.hasAvailability = available
    if (this.currentStore.services == undefined) {
      this.currentStore.services = [];
    }
    this.logProvider.addError({
      newStore: this.currentStore,
      storeId: this.getCurrent().id,
      userMail: this.user.email,
      timeStamp: new Date(),
      page: 'storepROVIDER setStoreAvailability',
      time: this.generalProvider.getCalculatedTime().format('YYYY-MM-DD HH:mm'),
    });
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

  generateTakeAwayQR() {
    return this.returnCode(4, 0).then(res => {
      return this.afs.doc('stores/' + this.currentStore.id).update({
        takeAwayQR: MENOO_DOWNLOAD_URL + QR_ACTION_TAKE_AWAY_ON_DEMAND + "-" + res,
        takeAwayCode: res
      });
    }, err => {
      throw "cant create qr code"
    })
  }

  returnCode(length, stack) {
    let code: any = this.commonCodeProvider.randomString(length, ALPHA_NUMERIC_ALPHABET);
    return new Promise((resolve, reject) => {
      return this.settingsProvider.saveNewAlphaNumericCode(code).then(res => {
        resolve(code);
      }, err => {
        if (stack > 10) {
          length++;
        }
        if (stack > 20) {
          reject();
        } else {
          resolve(this.returnCode(length, stack + 1));
        }
      });
    });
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

  getPendingTables() {
    return this.afs.collection('pendingTables/' + this.storeId + '/pending/', ref => ref.where('pending', '==', true)).snapshotChanges().map(actions => {
      return actions.map(a => {
        const data = a.payload.doc.data() as any;
        const id = a.payload.doc.id;
        return { id, ...data };
      });
    });
  }


  //NEW BOOKING MODULE 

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

  updateMenu(storeId, menuArray) {
    let array = { intervals: JSON.parse(JSON.stringify(menuArray)) };
    return this.afs.doc('menus/' + storeId).set(array);
  }

  getMenusOnce() {
    let menus;
    const db = firebase.firestore();
    const doc = db.collection('menus').doc(this.currentStore.id);
    return new Promise((resolve, reject) => {
      doc.get().then(doc => {
        if(doc.data()){
          menus = doc.data().menus;
          resolve(menus);
        }else{
          resolve(null);
        }
      });
    });
  }

  updateRestoMenus(restoMenu) {
    let array = { menu: JSON.parse(JSON.stringify(restoMenu)) };
    return this.afs.doc('restoMenu/' + this.currentStore.id).set(array);
  }

  getRestoMenusOnce() {
    let menus;
    const db = firebase.firestore();
    const doc = db.collection('restoMenu').doc(this.currentStore.id);
    return new Promise((resolve, reject) => {
      doc.get().then(doc => {
        if(doc.data()){
          menus = doc.data();
          resolve(menus);
        }else{
          resolve(null);
        }
      });
    });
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
    const documentReference = this.afs.doc<Interval>('intervals/' + this.currentStore.id);
    // running the transaction
    return firebase.firestore().runTransaction(t => {
      return t.get(documentReference.ref)
        .then(doc => {
          let intervalsArray = doc.data().intervals;
          let dateOnly = date.format('YYYY-MM-DD');
          let tomorroDateOnly = moment(date).add(1, 'day').format('YYYY-MM-DD');
          let hourStart = date.format('HH:mm');
          let dayOFweek = date.day();
          let dateEnd = moment(date).add(this.currentStore.stay, 'minutes');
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
              res2 = this.getCancelIntervals(intervalTom, tomorroDateOnly, '00:00', hourEnd, this.currentStore, guestQuantity)
              hourEnd = '24:00';
            }
          }
          if (interval) {
            let res = this.getCancelIntervals(interval, dateOnly, hourStart, hourEnd, this.currentStore, guestQuantity);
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

  randomise(min, max) {
    return Math.floor(Math.random() * (max - min)) + min;
  }

  checkIfBookingsAreStillValid(resto, reasons) {
    return new Promise<any>((resolve, reject) => {
      this.bookingProvider.getAllFutureBookings(resto.id).then(async res => {
        let bookings: any = res;
        let book;
        let bookDate;
        let length = bookings.length;
        if (!bookings || length == 0) {
          resolve();
        }
        for (let book of bookings) {
          bookDate = moment(book.bookingDate, 'YYYY-MM-DD HH:mm');
          await this.evaluateSpecificBooking(bookDate, book, resto, reasons);
        }
        resolve();
      });
    });
  }

  evaluateSpecificBooking(bookDate, book, resto, reasons) {
    return new Promise<any>((resolve, reject) => {
      let date = moment(book.bookingDate);
      let bookDateSimple = moment(book.bookingDate, 'YYYY-MM-DD').format('YYYY-MM-DD');
      let today = this.generalProvider.getCalculatedTime().format('YYYY-MM-DD');
      let evaluateIsClosedDay = today == bookDateSimple && !resto.availability;
      if (!evaluateIsClosedDay) {
        return this.createBookingTransaction(date, book.guestQuantity, this.currentStore).then(res => {
          resolve();
        }, err => {
          resolve(this.bookingProvider.cancelBooking(book, reasons));
        });
      } else {
        resolve();
      }
    });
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
        this.evaluateAndPush(store.daysSchedule[this.commonCodeProvider.getTomorrow(i)], closedDaysArray, i);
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
    let today = this.generalProvider.getCalculatedTime();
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
        date: new Date(this.generalProvider.getCalculatedTime().format()),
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

  checkIfIntrvalsContinueToNextDayAndConcatArray(intervalsToday, intervalsTomorrow, amountOfIntervals, today) {
    let todayLength = intervalsToday.length;
    let lastToday = intervalsToday[todayLength - 1].hour;
    if (intervalsTomorrow && intervalsTomorrow.length > 0) {
      let firstTomorrow = intervalsTomorrow[0].hour;
      if (lastToday >= TWENTY_THREE_FORTY_FIVE && firstTomorrow == ZERO_HOURS) {
        return this.commonCodeProvider.concatIntervalArray(intervalsToday, intervalsTomorrow, amountOfIntervals, today);
      }
    }
    return intervalsToday;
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

  updateActive(category: CategoryStore, active) {
    const documentReference = this.afs.doc<Store>('stores/' + this.storeId);
    // running the transaction
    return firebase.firestore().runTransaction(t => {
      // returning the transaction function
      return t.get(documentReference.ref)
        .then(doc => {
          const store = doc.data();
          store.id = doc.id;
          category.isActive = active;
          let stop = false;
          for (let index = 0; index < store.categoryStore.length && !stop; index++) {
            if (category.id == store.categoryStore[index].id || category.categoryId == store.categoryStore[index].id) {
              store.categoryStore[index] = category;
              stop = true;
            }
          }
          if (store.services == undefined) {
            store.services = [];
          }
          t.update(documentReference.ref, {
            categoryStore: store.categoryStore,
          });
        });
    })
  }
}
