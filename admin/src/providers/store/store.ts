import { Injectable } from '@angular/core';
import { AngularFirestore, AngularFirestoreCollection } from "angularfire2/firestore";
import { PrintSettings, Store } from "../../models/store";
import { ItemProvider } from "../../providers/item/item";
import { Item } from "../../models/item";
import { Table } from "../../models/table";
import { CategoryStore } from "../../models/categoryStore";
import { Observable } from 'rxjs/Observable';
import { Promotions } from '../../models/promotions';
import firebase from 'firebase';
import { RestoCloseReasons } from '../../models/restoCloseReasons';
import moment from 'moment';
import { GeneralProvider } from '../API/general/general';
import { LogProvider } from '../log/log';
import * as Enums from '../../app/enums';
import { BlacklistedCustomer } from '../../models/blacklistedCustomer';
import { BehaviorSubject } from 'rxjs';
import { CommonCodeProvider } from '../common-code/common-code';
import { Order } from '../../models/order';
import { Events } from 'ionic-angular';
import { ZERO_HOURS, QR_ACTION_OPEN_TABLE, MENOO_DOWNLOAD_URL, QR_ACTION_TAKE_AWAY_ON_DEMAND, ALPHA_NUMERIC_ALPHABET } from './../../providers/constants';
import { TWENTY_THREE_FORTY_FIVE } from './../../providers/constants';
import { CashConfirmation } from '../../models/cashConfirmation';
import { User } from '../../models/user';
import { ClosedTables } from '../../models/closedTables';
import { Market } from '../../models/market';
import { SettingProvider } from '../setting/setting';
import { Sector } from '../../models/sector';
import * as uuid from 'uuid';
import { GrantedGift } from '../../models/grantedGift';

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
  addedCategoryFirstTime: boolean = false;
  public cashConfirmations: Array<CashConfirmation>;
  public cashConfirmationsSubject: BehaviorSubject<Array<CashConfirmation>> = new BehaviorSubject<Array<CashConfirmation>>([]);
  public closedTables: Array<ClosedTables>;
  public closedTablesSubject: BehaviorSubject<Array<ClosedTables>> = new BehaviorSubject<Array<ClosedTables>>([]);
  public marketSubject: BehaviorSubject<Array<Market>> = new BehaviorSubject<Array<Market>>([]);
  _daysConfig: Array<any>;

  constructor(public afs: AngularFirestore, public itemProvider: ItemProvider,
    public events: Events,
    public generalProvider: GeneralProvider, public commonCodeProvider: CommonCodeProvider,
    public logProvider: LogProvider, public settingsProvider: SettingProvider) {
    this.storesCollection = afs.collection<Store>('stores');
    this.stores = this.storesCollection.valueChanges();
    this.store = this.getCurrent();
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
    this.allMarkets().subscribe(res => {
      this.marketSubject.next(res);
    })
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
      });
    });
  }

  getStoreSubject() {
    return this.storeSubject;
  }

  removePhoto(photo) {
    return this.generalProvider.getServerIncremental().then(time => {
      let removeIndex = this.currentStore.photos.map(function (photo) { return photo; })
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

  updateAutomaticTableAssignment(store) {
    return this.afs.doc('stores/' + store.id).update({
      automaticTableAssignment: store.automaticTableAssignment,
    });
  }

  getGrantedGift(famId) {
    let gift;
    const db = firebase.firestore();
    const collection = db.collection('grantedGifts');
    let query = collection.where('tableFamilyId', '==', famId)
    return new Promise<GrantedGift>((resolve) => {
      query.get().then(snapshot => {
        snapshot.forEach(doc => {
          gift = doc.data() as GrantedGift
          gift.id = doc.id;
        });
        resolve(gift);
      });
    });
  }

  addGrantedGift(grantedGift: GrantedGift) {
    return this.afs.collection('grantedGifts').add(grantedGift);
  }

  updateGrantedGift(id, qty) {
    return this.afs.doc('grantedGifts/' + id).update({
      amount: qty
    });
  }

  updateCalendar(store) {
    return this.afs.doc('stores/' + store.id).update({
      closedDaysCalendar: store.closedDaysCalendar,
    });
  }

  updatePayMethods(array){
    return this.afs.doc('stores/' + this.storeId).update({
      payMethods: array,
    });
  }

  getStore(id) {
    let store;
    const db = firebase.firestore();
    const doc = db.collection('stores').doc(id);
    return new Promise<Store>((resolve, reject) => {
      doc.get().then(doc => {
        store = doc.data() as Store;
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

  getLocalities() {
    let locality;
    let localities = [];
    const db = firebase.firestore();
    const collection = db.collection('localities');
    return new Promise((resolve) => {
      collection.get().then(snapshot => {
        snapshot.forEach(doc => {
          locality = doc.data();
          locality.id = doc.data().id;
          localities.push(locality);
        });
      });
      resolve(localities);
    });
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

  async addTable(table: Table) {
    this.storeId = await this.getCurrent().id;
    const documentReference = this.afs.doc<Store>('stores/' + this.storeId);
    // running the transaction
    return firebase.firestore().runTransaction(async t => {
      const doc = await t.get(documentReference.ref);
      let store = doc.data();
      store.id = doc.id;
      store.updatedAt = Number(this.generalProvider.getCalculatedTime().toISOString());
      table.numberId = this.checkHighestNumberId(store.tables) + 1;
      let qrCodeImg: any = await this.getImageFromService(MENOO_DOWNLOAD_URL + QR_ACTION_OPEN_TABLE + "-" + btoa(this.storeId + "_" + table.numberId))
      if (qrCodeImg)
        table.qrCode = qrCodeImg;
      store.tables.push(table);
      store.tables.sort((n1, n2) => n1.numberId - n2.numberId);
      t.update(documentReference.ref, {
        updatedAt: store.updatedAt,
        tables: store.tables,
      });
    });
  }

  checkHighestNumberId(tables) {
    let highest = 0;
    for (let table of tables) {
      if (table.numberId > highest) highest = table.numberId;
    }
    return highest;
  }

  async createImageFromBlob(image: Blob) {
    return new Promise((resolve, reject) => {
      let reader = new FileReader();
      reader.addEventListener('load', async () => {
        this.qrCodeImg = await reader.result;
        resolve(reader.result);
      }, false);
      if (image) {
        reader.readAsDataURL(image);
      }
    })
  }

  async getImageFromService(qrUrl) {
    return new Promise(async (resolve, reject) => {
      let data = await this.generalProvider.getImage(qrUrl);
      let imgData = await this.createImageFromBlob(data);
      resolve(imgData);
    })
  }

  addMultipleTable(from?, to?, tableArray?) {
    const documentReference = this.afs.doc<Store>('stores/' + this.storeId);
    // running the transaction
    return firebase.firestore().runTransaction(t => {
      return t.get(documentReference.ref)
        .then(async doc => {
          let store = doc.data();
          store.id = doc.id;
          store.updatedAt = Number(this.generalProvider.getCalculatedTime().toISOString());
          if (from && to) {
            for (let i = from; i <= to; i++) {
              await this.refactorTableAddMultiple(i, store);
            }
          } else {
            for (let t of tableArray) {
              await this.refactorTableAddMultiple(t.num, store);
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

  async refactorTableAddMultiple(numberToShow, store) {
    let table: any = {
      storeId: store.id,
      numberId: 1,
      numberToShow: numberToShow,
      isBusy: false
    }
    table.numberId = store.tables && store.tables.length > 0 ? ((store.tables[store.tables.length - 1]).numberId) + 1 : 0;
    let qrCodeImg: any = await this.getImageFromService(MENOO_DOWNLOAD_URL + QR_ACTION_OPEN_TABLE + "-" + btoa(store.id + "_" + table.numberId))
    table.qrCode = qrCodeImg;
    store.tables.push(table);
  }

  updateTables(store) {
    return this.afs.doc('stores/' + store.id).update({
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
    }
    item.storeId = this.storeId;
    return this.itemProvider.add(item);
  }

  addCategoryStoreWithPendingItem(category: CategoryStore) {
    if (!this.categoryExists(category)) {
      this.addedCategoryFirstTime = true;
      this.addCategoryStore(category);
      this.currentStore.categoryStore.push(category);
    }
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
        let removeIndex = this.currentStore.promotions.map(function (promotion) { return promotion.id; })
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
        let removeIndex = this.currentStore.promotions.map(function (promotion) { return promotion.id; })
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

  setIsAlive(storeName, time) {
    return this.afs.collection('aliveStatus').doc(this.storeId).update({ lastLog: time, storeName: storeName })
  }

  setDaysArray(daysArray) {
    return this.afs.collection('aliveStatus').doc(this.storeId).update({ daysArray: daysArray });
  }

  getAliveArray() {
    return this.afs.collection('aliveStatus').doc(this.storeId).valueChanges().take(1);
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
        if (store.daysSchedule) {
          store.daysSchedule = JSON.parse(JSON.stringify(store.daysSchedule));
        }
        if (store.services == undefined)
          store.services = [];
        if (store.autoTakeAway == undefined)
          store.autoTakeAway = false;
        if (store.notShowPriceBooking == undefined)
          store.notShowPriceBooking = false;
        resolve(this.afs.doc('stores/' + store.id).update(store));
      });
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

  async updateStoreSectors(store: Store, sector: Sector, action: Enums.Actions.UPDATE | Enums.Actions.DELETE) {
    const newSector: boolean = sector.id ? false : true;

    if (action === Enums.Actions.DELETE) {
      store.sectors = store.sectors.filter(storeSector => { return storeSector.id !== sector.id });
      if (store.printSettings && store.printSettings.unifiedTicketSectorId === sector.id) {
        store.printSettings.unifiedTicketSectorId = '';
        await this.updateStorePrintSettings(store, store.printSettings);
      }
    } else if (action === Enums.Actions.UPDATE) {
      if (!store.sectors) store.sectors = [];

      newSector ?
        sector.id = uuid.v4() :
        store.sectors = store.sectors.filter(storeSector => { return storeSector.id !== sector.id });

      const time = await this.generalProvider.getServerTime();
      sector.updatedAt = moment(time, 'YYYY-MM-DD HH:mm').format('YYYY-MM-DD HH:mm');
      store.sectors.push(sector);
    }

    let batch = newSector ?
      this.afs.firestore.batch() :
      this.itemProvider.getItemsSectorBatch(sector, action);

    const storeRef = this.afs.doc<Store>('stores/' + store.id);
    batch.update(storeRef.ref, { sectors: store.sectors });

    await batch.commit();
    this.setCurrent(store);
  }

  async updateStorePrintSettings(store: Store, settings: PrintSettings): Promise<void> {
    await this.afs.doc('stores/' + store.id).update({
      printSettings: settings,
    });
    store.printSettings = settings;
    this.setCurrent(store);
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

  updateCategoryStoreArray(store: Store) {
    this.logProvider.addError({
      newStore: store,
      storeId: this.getCurrent().id,
      updateCategoryStore: store.categoryStore,
      userMail: this.user.email,
      timeStamp: new Date(),
      page: 'storepROVIDER updateCategory',
      time: this.generalProvider.getCalculatedTime().format('YYYY-MM-DD HH:mm'),
    });
    return this.afs.doc('stores/' + store.id).update({
      categoryStore: store.categoryStore,
    })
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
          //PREVENT CATEGORY REMOVAL
          // store.categoryStore = store.categoryStore.filter(cat => {
          //   return !(category.id == cat.id || category.categoryId == cat.id) && (cat.itemCount > 0 || cat.pendingItems > 0);
          // });
          store.categoryStore = store.categoryStore.filter(cat => {
            if (category.id == cat.id && cat.orderInList != undefined && category.orderInList == undefined) category.orderInList = cat.orderInList;
            return !(category.id == cat.id || category.categoryId == cat.id);
          });
          store.categoryStore.push(category);
          this.commonCodeProvider.attemptPreviousOrderArray(store.categoryStore);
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
          return t.update(documentReference.ref, {
            categoryStore: store.categoryStore,
          });
        });
    })
  }

  updateCategoryPending(category: CategoryStore) {
    if (this.addedCategoryFirstTime) {
      const documentReference = this.afs.doc<Store>('stores/' + this.storeId);
      // running the transaction
      return firebase.firestore().runTransaction(t => {
        // returning the transaction function
        return t.get(documentReference.ref)
          .then(doc => {
            const store = doc.data();
            store.id = doc.id;
            //PREVENT CATEGORY REMOVAL
            store.categoryStore = store.categoryStore.filter(cat => {
              return !((category.id && category.id == cat.id) || category.categoryId == cat.id);
            });
            category.pendingItems = 1;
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
    else {
      const documentReference = this.afs.doc<Store>('stores/' + this.storeId);
      // running the transaction
      return firebase.firestore().runTransaction(t => {
        // returning the transaction function
        return t.get(documentReference.ref)
          .then(doc => {
            const store = doc.data();
            store.id = doc.id;
            //PREVENT CATEGORY REMOVAL
            store.categoryStore = store.categoryStore.filter(cat => {
              return !((category.id && category.id == cat.id) || category.categoryId == cat.id);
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
          return t.update(documentReference.ref, {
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

  updateRestoMenu(menu) {
    let restoMenu = { restoMenu: JSON.parse(JSON.stringify(menu)) };
    return this.afs.doc('restoMenu/' + this.currentStore.id).set(restoMenu);
  }

  getRestoMenusOnce() {
    let menus;
    const db = firebase.firestore();
    const doc = db.collection('restoMenu').doc(this.currentStore.id);
    return new Promise((resolve, reject) => {
      doc.get().then(doc => {
        if (doc.data()) {
          menus = doc.data().restoMenu;
          resolve(menus);
        } else {
          resolve(null);
        }
      });
    });
  }

  updatePreLoadedMenus(PreLoadedMenu) {
    let array = { menu: JSON.parse(JSON.stringify(PreLoadedMenu)) };
    return this.afs.doc('preLoadedMenus/' + this.currentStore.id).set(array);
  }

  getPreLoadedMenusOnce() {
    let menus;
    const db = firebase.firestore();
    const doc = db.collection('preLoadedMenus').doc(this.currentStore.id);
    return new Promise((resolve, reject) => {
      doc.get().then(doc => {
        if (doc.data()) {
          menus = doc.data();
          resolve(menus);
        } else {
          resolve(null);
        }
      });
    });
  }

  setStoreEditing(storeId: string, editing: boolean) {
    return this.generalProvider.getServerIncremental().then(time => {
      return this.afs.doc('stores/' + storeId).update({
        isEditing: editing,
        updatedAt: time,
      });
    });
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
        this._daysConfig = [];
        if (todayNum <= daysLength) {
          this.generateDaysArrayForMonth(currentYear, currentMonth, daysLength, todayNum, store, time);
        }
        if (currentMonth == 12) {
          nextMonth = 1;
          currentYear++;
        }
        let firstDayNextmonth = moment(currentYear + "-" + nextMonth + "-" + 1, 'YYYY-MM-DD');
        let daysLengthNextMonth = firstDayNextmonth.daysInMonth();
        this.generateDaysArrayForMonth(currentYear, nextMonth, daysLengthNextMonth, 1, store, time);
        resolve(this._daysConfig);
      });
    });
  }

  generateDaysArrayForMonth(currentYear, currentMonth, monthLength, startDay, store, time) {
    let flag = true;
    if (!store.availability) {
      this._daysConfig.push({
        date: new Date(moment(time, 'YYYY-MM-DD HH:mm').format()),
        disable: true
      })
      startDay++;
    }
    for (var i = startDay; i <= monthLength; i++) {
      let date = moment(currentYear + "-" + currentMonth + "-" + i + ' 08:00', 'YYYY-MM-DD HH:mm');
      if (store.closedDaysCalendar && store.closedDaysCalendar.length > 0) {
        for (let day of store.closedDaysCalendar) {
          let dayofdate = moment(date).format('YYYY-MM-DD')
          if (dayofdate == moment(day).format('YYYY-MM-DD')) {
            flag = false;
            this._daysConfig.push({
              date: date.toDate(),
              disable: true
            })
          }
        }
        if (flag) {
          this._daysConfig.push({
            date: date.toDate(),
            disable: false
          })
        }
        flag = true;
      } else {
        this._daysConfig.push({
          date: date.toDate(),
          disable: false
        })
      }
    }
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
        this.afs.collection('orders').doc(orderSnapshot.id).update({
          status: status,
          updatedAt: Date.now()
        });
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

  getActiveSectors(store: Store): Sector[] {
    return store.sectors ?
      store.sectors.filter(sector => { return sector.allowPrinting }) :
      [];
  }
}
