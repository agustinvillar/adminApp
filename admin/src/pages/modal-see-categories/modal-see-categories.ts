import { Component } from '@angular/core';
import { NavController, NavParams, ViewController, ModalController, Events } from 'ionic-angular';
import { CategoryStore } from '../../models/categoryStore';
import { StoreProvider } from '../../providers/store/store';
import { ItemProvider } from '../../providers/item/item';
import { ModalAddItemPage } from '../modal-add-item/modal-add-item';
import { ModalPage } from '../abstracts/modal';

/**
 * Generated class for the ModalAddOrderPage page.
 *
 * See https://ionicframework.com/docs/components/#navigation for more info on
 * Ionic pages and navigation.
 */
@Component({
  selector: 'page-modal-see-categories',
  templateUrl: 'modal-see-categories.html',
})
export class ModalSeeCategoriesPage extends ModalPage {
  categoryStore: Array<CategoryStore>;
  itemsInCategories: Array<any>;

  constructor(public viewCtrl: ViewController, public events: Events, public navCtrl: NavController, public navParams: NavParams,
    public storeProvider: StoreProvider, public itemProvider: ItemProvider,
    public modalCtrl: ModalController) {
    super(viewCtrl, events)
  }


  ionViewDidLoad() {
    this.itemsInCategories = [];
    this.categoryStore = this.storeProvider.getCategories();
    this.categoryStore = this.categoryStore.sort(function(a, b) {
      let nameA = a.name.toUpperCase(); // ignore upper and lowercase
      let nameB = b.name.toUpperCase(); // ignore upper and lowercase
      if (nameA < nameB) {
        return -1;
      }
      if (nameA > nameB) {
        return 1;
      }
      return 0;
    }).filter(cat => {
      return cat.isActive != false;
    });
    let category;
    for (let i = 0; i < this.categoryStore.length; i++) {
      category = this.categoryStore[i];
      this.itemsInCategories.push({ catId: category.id, catName: category.name, photo: category.photo, items: null, show: false })
    }
    this.fillItemsArrayAsync();
  }


  async fillItemsArrayAsync() {
    let items;
    let storeId = this.storeProvider.getCurrent().id;
    let category;
    for (let i = 0; i < this.itemsInCategories.length; i++) {
      category = this.itemsInCategories[i];
      items = await this.itemProvider.findByCategoryOnce(category.catId, storeId);
      category.items = items;
    }
  }

  toggleViewItems(i) {
    this.itemsInCategories[i].show = !this.itemsInCategories[i].show;
  }

  dismiss() {
    this.viewCtrl.dismiss();
  }

  addItem(item) {
    let params: any = { item: item };
    let modal = this.modalCtrl.create(ModalAddItemPage, params);
    modal.onDidDismiss((data) => {
      if (data && data.cartItem) {
        this.viewCtrl.dismiss({ cartItem: data.cartItem })
      }else{
        this.dismiss();
      }
    });
    modal.present();
  }

}
