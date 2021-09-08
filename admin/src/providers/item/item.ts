import { Injectable } from '@angular/core';
import { AngularFirestore, AngularFirestoreCollection } from "angularfire2/firestore";
import { Item } from "../../models/item";
import { DEFAULT_ITEM_THUMB } from "../constants";
import firebase from 'firebase';
import { BehaviorSubject } from 'rxjs';
import moment from 'moment';
import { User } from '../../models/user';
import * as Enums from "../../app/enums";
import { PendingItem } from '../../models/pendingItem';
import { Sector } from '../../models/sector';
import { CommonCodeProvider } from '../common-code/common-code';
import { AuditProvider } from '../audit/audit';
import { CartItem } from '../../models/cart-item';

@Injectable()
export class ItemProvider {
  private itemCollection: AngularFirestoreCollection<Item>;
  private storeId: string;
  public defaultItem: Item = {
    storeId: '',
    categoryId: '',
    category: '',
    description: '',
    name: '',
    price: null,
    stock: null,
    thumbnail: DEFAULT_ITEM_THUMB,
    images: [],
    promotions: {
      name: '',
      discount: '',
      activated: false
    },
    isActive: true
  };
  public itemSubject: BehaviorSubject<Array<Item>> = new BehaviorSubject<Array<Item>>([]);
  public allItems: Array<Item>;
  public currentItem: Item;

  constructor(public afs: AngularFirestore, private commonCodeProvider: CommonCodeProvider,
    public auditProvider: AuditProvider) {
    this.currentItem = this.defaultItem;
  }

  init(storeId) {
    this.storeId = storeId;
    this.itemCollection = this.afs.collection<Item>('items', ref => ref.where('storeId', '==', storeId));
    this.all().subscribe(res => {
      this.allItems = res;
      this.itemSubject.next(res);
    });
  }

  all() {
    return this.itemCollection.snapshotChanges().map(actions => {
      return actions.map(a => {
        const data = a.payload.doc.data() as Item;
        const id = a.payload.doc.id;
        return { id, ...data };

      });
    });
  }

  add(item: Item) {
    item.storeId = this.storeId;
    item = this.convertPrice(item);
    item = this.setThumbnail(item);
    return this.itemCollection.add(item);
  }

  addPending(item: Item, user: User, type: Enums.itemAction) {
    item.storeId = this.storeId;
    item = this.convertPrice(item);
    item = this.setThumbnail(item);
    let ref = this.afs.collection<Item>('items').ref.doc();
    return this.afs.doc('pendingItems/' + ref.id).set({
      newItem: item,
      storeId: this.storeId,
      timeStamp: moment().format('YYYY-MM-DD HH:mm'),
      userId: user.id,
      userName: user.name,
      type: type
    });
  }

  getAllItems() {
    return this.allItems;
  }

  getAllItemsWithExtras() {
    return this.commonCodeProvider.cloneArray(this.allItems).filter(it => {
      return it.options && it.options.length > 0;
    })
  }

  update(id, item: Item, priceModifiedHour) {
    item = this.convertPrice(item);
    item = this.setThumbnail(item);
    item.priceModifiedHour = priceModifiedHour
    return this.afs.doc('items/' + id).update(item);
  }

  updateActive(id, active) {
    return this.afs.doc('items/' + id).update({
      isActive: active,
    });
  }

  updateWithoutTime(id, item: Item) {
    item = this.convertPrice(item);
    item = this.setThumbnail(item);
    return this.afs.doc('items/' + id).update(item);
  }

  updateInBatch(items: Array<Item>, newCat) {
    let itemRef;
    let batch = firebase.firestore().batch();
    for (let i = 0; i < items.length; i++) {
      this.updateItemCategory(items[i], newCat);
      items[i] = this.convertPrice(items[i]);
      items[i] = this.setThumbnail(items[i]);
      itemRef = this.afs.doc('items/' + items[i].id);
      batch.update(itemRef.ref, items[i]);
    }
    return batch.commit();
  }

  updateItemCategory(item, newCat) {
    item.category = newCat.name;
    item.categoryFilters[0].id = newCat.id;
    item.categoryFilters[0].name = newCat.name;
    item.categoryFilters[0].fileName = newCat.photo;
    item.categoryFilters[0].categoryId = newCat.id;
    item.categoryFilters[0].group = newCat.group;
    item.categoryId = newCat.id;
  }

  updatePending(id, item: Item, user: User) {
    item = this.convertPrice(item);
    item = this.setThumbnail(item);
    this.afs.doc('pendingItems/' + id).set({
      newItem: item,
      storeId: this.storeId,
      timeStamp: moment().format('YYYY-MM-DD HH:mm'),
      userId: user.id,
      userName: user.name,
      type: Enums.itemAction.UPDATE
    });
    return this.afs.doc('items/' + id).update({
      pendingAproval: true,
    });
  }

  updateCategory(id, item: Item) {
    return this.afs.doc('items/' + id).update(item);
  }

  // set first image as thumbnail
  setThumbnail(item: Item) {
    if (item && item.images && item.images.length) {
      item.thumbnail = item.images[0].thumbnail;
    }

    return item;
  }

  remove(id) {
    return this.afs.doc('items/' + id).delete();
  }
  removePending(id) {
    return this.afs.doc('pendingItems/' + id).delete();
  }

  // get default data for item
  setDefaultItem(item: Item) {
    this.currentItem = item;

    return this.currentItem;
  }

  removeByCategory(cat, store, user) {
    this.findByCategory(cat.categoryId ? cat.categoryId : cat.id).take(1).subscribe(async items => {
      await this.auditProvider.saveItemRecord(store, items, null, user, Enums.AuditActions.DELETE, Enums.AuditType.ITEM, cat);
      items.forEach(item => {
        this.remove(item.id);
      })
    });
  }

  removeCategoryPending(catId) {
    return this.afs.collection('pendingItems', ref =>
      ref.where('storeId', '==', this.storeId)).snapshotChanges().map(actions => {
        return actions.map(a => {
          const data = a.payload.doc.data() as PendingItem;
          const id = a.payload.doc.id;
          return { id, ...data };
        });
      }).take(1).subscribe(res => {
        let items: any = res;
        items.forEach(item => {
          if (item.newItem.categoryId == catId) this.removePending(item.id);
        })
      });
  }

  findByCategory(catId) {
    return this.afs.collection<Item>('items', ref => ref.where('categoryId', '==', catId)
      .where('storeId', '==', this.storeId))
      .snapshotChanges().map(actions => {
        return actions.map(a => {
          const data = a.payload.doc.data() as Item;
          const id = a.payload.doc.id;
          return { id, ...data };
        });
      });
  }

  findByCategoryOnce(catId, storeId) {
    let items = [];
    const db = firebase.firestore();
    const collection = db.collection('items');
    let query = collection.where('categoryId', '==', catId)
      .where('storeId', '==', storeId)
    return new Promise((resolve, reject) => {
      query.get().then(snapshot => {
        snapshot.forEach(doc => {
          let item = doc.data();
          item.id = doc.id;
          items.push(item);
        });
        resolve(items);
      });
    });
  }

  getItemsByStore(storeId: string){
    let item;
    let items = [];
    const db = firebase.firestore();
    const collection = db.collection('items');
    let query = collection.where('storeId', '==', storeId);
    return new Promise((resolve, reject)=>{
      query.get().then(snapshot => {
        snapshot.forEach(doc=>{
          item = doc.data();
          item.id = doc.id;
          items.push(item);
        });
        resolve(items);
      });
    });
  }

  findByStoreOnce(storeId) {
    let items = [];
    const db = firebase.firestore();
    const collection = db.collection('items');
    let query = collection.where('storeId', '==', storeId)
    return new Promise((resolve, reject) => {
      query.get().then(snapshot => {
        snapshot.forEach(doc => {
          let item = doc.data();
          item.id = doc.id;
          items.push(item);
        });
        resolve(items);
      });
    });
  }

  findByCustomCategory(catId, storeId) {
    return this.afs.collection<Item>('items', ref =>
      ref.where('categoryId', '==', catId)
        .where('customCategory', '==', true)
        .where('storeId', '==', storeId))
      .snapshotChanges().map(actions => {
        return actions.map(a => {
          const data = a.payload.doc.data() as Item;
          const id = a.payload.doc.id;
          return { id, ...data };
        });
      });
  }

  createNewDefaultItem() {
    let defaultItem: Item = {
      storeId: '',
      categoryId: '',
      category: '',
      description: '',
      name: '',
      price: null,
      stock: null,
      thumbnail: DEFAULT_ITEM_THUMB,
      images: [],
      promotions: {
        name: '',
        discount: '',
        activated: false,
      },
      options: [],
      isActive: true,
      recommended: false,
      takeAwayListRecomended: false,
    };
    return defaultItem;
  }
  // covert item price to string
  convertPrice(item: Item) {
    item.price *= 1;
    return item;
  }

  updatePendingIsActive(id, isActive) {
    let documentReference = this.afs.doc<PendingItem>('pendingItems/' + id);
    firebase.firestore().runTransaction(transaction => {
      return transaction.get(documentReference.ref).then(doc => {
        const pItem = doc.data();
        pItem.newItem.isActive = isActive
        transaction.update(documentReference.ref, {
          newItem: pItem.newItem
        })
      })
    })
  }

  getItemsSectorBatch(sector: Sector, action: Enums.Actions.UPDATE | Enums.Actions.DELETE) {
    let items: Item[] = [];
    this.allItems.forEach((item: Item) => {
      if (item.sectors) {
        for (let i = 0; i < item.sectors.length; i++) {
          if (item.sectors[i].id === sector.id) {
            action === Enums.Actions.UPDATE ?
              item.sectors[i] = this.commonCodeProvider.cloneObject(sector) :
              item.sectors = item.sectors.filter(itemSector => { return itemSector.id !== sector.id });
            items.push(item);
            break;
          }
        }
      }
    });

    let batch = this.afs.firestore.batch();
    for (let item of items) {
      console.log(item)
      const itemRef = this.afs.doc<Item>('items/' + item.id);
      batch.update(itemRef.ref, { sectors: item.sectors });
    }
    return batch;
  }

  get(id: string) {
    let item;
    const collection = firebase.firestore().doc('items/' + id);

    return new Promise((resolve, reject) => {
      collection.get().then(doc => {
        item = doc.data();
        item.id = doc.id;
        resolve(item);
      });
    });
  }

  cleanDeletedItems(cat, items) {
    let found;
    let cleanItems = [];
    let missingItems = false;
    for (let it of cat.items) {
      found = items.find(i => {
        return i.id == it.id;
      })
      if (found) {
        it.name = found.name;
        cleanItems.push(it);
      } else {
        missingItems = true;
      }
    }
    cat.items = cleanItems;
    return { cat: cat, missingItems: missingItems };
  }

  validateMenuData(menu, totalCategories, items) {
    let found;
    let cleanCateogries = [];
    let missingItems = false;
    if (menu.categories && totalCategories) {
      for (let cat of menu.categories) {
        found = false;
        totalCategories.forEach(cus => {
          if (cus.id == cat.catId) {
            found = true;
            cat.catName = cus.name;
          }
        })
        if (found) {
          let result = this.cleanDeletedItems(cat, items);
          cat = result.cat;
          if (!missingItems) missingItems = result.missingItems;
          cleanCateogries.push(cat);
        } else {
          missingItems = true;
        }
      }
    }
    menu.categories = cleanCateogries;
    return missingItems;
  }

  isSameItemAndVariations(it1: CartItem, it2: CartItem) {
    if (it1.id != it2.id) return false;
    if (it1.options && it2.options) {
      if (it1.options.length != it2.options.length) return false;
      for (let i = 0; i < it1.options.length; i++) {
        if (
          it1.options[i].name != it2.options[i].name ||
          it1.options[i].qty != it2.options[i].qty
        )
          return false;
      }
      return true;
    }
    return !it1.options && !it2.options;
  }

  groupSameItems(items1: Array<CartItem>, itemsToClone: Array<CartItem>) {
    let optionsSame;
    let op1;
    let op2;
    let it1;
    let it2;
    let items2 = this.commonCodeProvider.cloneArray(itemsToClone);
    for (let i = 0; i < items1.length; i++) {
      it1 = items1[i];
      for (let j = 0; j < items2.length; j++) {
        it2 = items2[j];
        if (it1.id == it2.id) {
          if (it1.options && it1.options.length) {
            if (
              it2.otions &&
              it2.options.length &&
              it2.options.length == it1.options.length
            ) {
              optionsSame = true;
              for (let h = 0; h < it1.options.length; h++) {
                op1 = it1.options[h];
                for (let k = 0; k < it2.options.length; k++) {
                  op2 = it2.options[k];
                  if (op1.name != op2.name || op1.quantity != op2.quantity)
                    optionsSame = false;
                }
              }
              if (optionsSame) {
                it1.quantity += it2.quantity;
                it1.total = it1.subTotal * it1.quantity;
                items2.splice(j, 1);
              }
            }
          } else if (!it2.otions || !it2.options.length) {
            it1.quantity += it2.quantity;
            it1.total = it1.subTotal * it1.quantity;
            items2.splice(j, 1);
          }
        }
      }
    }
    if (items2.length) this.commonCodeProvider.concatArray(items1, items2);
    return items1;
  }
  
}
