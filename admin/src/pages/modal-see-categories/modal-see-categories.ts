import { Component } from '@angular/core';
import { NavController, NavParams, ViewController, ModalController, Events, IonicPage } from 'ionic-angular';
import { CategoryStore } from '../../models/categoryStore';
import { StoreProvider } from '../../providers/store/store';
import { ItemProvider } from '../../providers/item/item';
import { ModalAddItemPage } from '../modal-add-item/modal-add-item';
import { ModalPage } from '../abstracts/modal';
import { CATEGORY_IMAGES_PATH, DEFAULT_CUSTOM_CATEGORY_IMG } from '../../providers/constants';
import { ADMIN_PAGES } from '../../providers/pages';

@IonicPage()
@Component({
  selector: 'page-modal-see-categories',
  templateUrl: 'modal-see-categories.html',
})
export class ModalSeeCategoriesPage extends ModalPage {
  categoryStore: Array<CategoryStore>;
  itemsInCategories: Array<any>;
  path = CATEGORY_IMAGES_PATH;
  manual:boolean;
  searchText = '';

  constructor(public viewCtrl: ViewController, public events: Events, public navCtrl: NavController, public navParams: NavParams,
    public storeProvider: StoreProvider, public itemProvider: ItemProvider,
    public modalCtrl: ModalController) {
    super(viewCtrl, events)
  }


  ionViewWillLoad() {
    this.manual = this.navParams.get("manual");
    this.itemsInCategories = [];
    let category;
    let fileName;
    this.categoryStore = this.storeProvider.getCategories();
    for (let i = 0; i < this.categoryStore.length; i++) {
      category = this.categoryStore[i];
      fileName = category.fileName ? this.path + category.fileName : this.path + DEFAULT_CUSTOM_CATEGORY_IMG
      this.itemsInCategories.push({ catId: category.id, name: category.name, fileName: fileName, items: null, show: false })
    }

    this.itemsInCategories = this.itemsInCategories.sort(function (a, b) {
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
    let params: any = { item: item, manual:this.manual };
    let cssClass = item.options && item.options.length?'modal-normal':'modal-normal';
    let modal = this.modalCtrl.create(ADMIN_PAGES.MODAL_ADD_ITEM_PAGE, params, { cssClass:cssClass });
    modal.onDidDismiss((data) => {
      if (data && data.cartItem) {
        this.viewCtrl.dismiss({ cartItem: data.cartItem })
      }
    });
    modal.present();
  }

  searchItem(event){
    
    this.searchText = event.value;
  }

}
