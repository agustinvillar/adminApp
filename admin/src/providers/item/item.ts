import { Injectable } from '@angular/core';
import { AngularFirestore, AngularFirestoreCollection } from "angularfire2/firestore";
import { Item } from "../../models/item";
import { DEFAULT_ITEM_THUMB } from "../constants";
import firebase from 'firebase';

/*
 Generated class for the ItemProvider provider.

 See https://angular.io/guide/dependency-injection for more info on providers
 and Angular DI.
 */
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
    promotions: [],
    isActive: true
  };
  public currentItem: Item;

  constructor(public afs: AngularFirestore) {
    this.currentItem = this.defaultItem;
  }

  init(storeId) {
    this.storeId = storeId;
    this.itemCollection = this.afs.collection<Item>('itemStore/'+this.storeId+'/items/');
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

  update(id, item: Item, priceModifiedHour) {
    item = this.convertPrice(item);
    item = this.setThumbnail(item);
    item.priceModifiedHour = priceModifiedHour
    return this.afs.doc('itemStore/'+this.storeId+'/items/' + id).update(item);
  }

  updateWithoutTime(id, item: Item) {
    item = this.convertPrice(item);
    item = this.setThumbnail(item);
    return this.afs.doc('itemStore/'+this.storeId+'/items/' + id).update(item);
  }

  updateCategory(id, item: Item) {
    return this.afs.doc('itemStore/'+this.storeId+'/items/' + id).update(item);
  }

  // set first image as thumbnail
  setThumbnail(item: Item) {
    if (item && item.images && item.images.length) {
      item.thumbnail = item.images[0].thumbnail;
    }

    return item;
  }

  remove(id) {
    return this.afs.doc('itemStore/'+this.storeId+'/items/' + id).delete();
  }

  // get default data for item
  setDefaultItem(item: Item) {
    this.currentItem = item;

    return this.currentItem;
  }

  removeByCategory(catId, storeId) {
    this.findByCategory(catId, storeId).take(1).subscribe(items => {
      items.forEach(item => {
        this.remove(item.id);
      })
    });
  }

  findByCategory(catId, storeId) {
    debugger;
    return this.afs.collection<Item>('itemStore/'+this.storeId+'/items/', ref => ref.where('categoryId', '==', catId))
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
    const collection = db.collection('itemStore/'+this.storeId+'/items/');
    let query = collection.where('categoryId', '==', catId)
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
    return this.afs.collection<Item>('itemStore/'+this.storeId+'/items/', ref =>
      ref.where('categoryId', '==', catId)
        .where('customCategory', '==', true))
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
      promotions: [],
      options:[],
      isActive: true
    };
    return defaultItem;
  }
  // covert item price to string
  convertPrice(item: Item) {
    var i;
    item.price *= 1;
    return item;
  }
}
