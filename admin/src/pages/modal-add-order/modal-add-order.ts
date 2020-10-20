import { Component } from '@angular/core';
import { IonicPage, NavController, NavParams, ViewController, ModalController, Events } from 'ionic-angular';
import { CategoryStore } from '../../models/categoryStore';
import { StoreProvider } from '../../providers/store/store';
import { ItemProvider } from '../../providers/item/item';
import { ModalAddItemPage } from '../modal-add-item/modal-add-item';
import { ModalPage } from '../abstracts/modal';
import { TableOpening } from '../../models/tableOpening';

/**
 * Generated class for the ModalAddOrderPage page.
 *
 * See https://ionicframework.com/docs/components/#navigation for more info on
 * Ionic pages and navigation.
 */
@Component({
  selector: 'page-modal-add-order',
  templateUrl: 'modal-add-order.html',
})
export class ModalAddOrderPage extends ModalPage{
  categoryStore: Array<CategoryStore>;
  itemsInCategories: Array<any>;
  tableOpening:TableOpening;
  tableOpeningFamilyRef:string;

  constructor(public viewCtrl: ViewController, public events: Events, public navCtrl: NavController, public navParams: NavParams,
    public storeProvider: StoreProvider, public itemProvider: ItemProvider, 
    public modalCtrl:ModalController,) {
      super(viewCtrl, events)
  }


  ionViewDidLoad() {

  }

   ionViewWillLoad() {
    this.itemsInCategories = [];
    this.categoryStore = this.storeProvider.getCategories();
    let category;
    for (let i = 0; i < this.categoryStore.length; i++) {
      category = this.categoryStore[i];
      this.itemsInCategories.push({ catId:category.id, catName: category.name, items: null, show: false })
    }
    this.fillItemsArrayAsync();
    this.tableOpening = this.navParams.get('tableOpening');
    this.tableOpeningFamilyRef = this.navParams.get('tableOpeningFamilyRef');
  }

  async fillItemsArrayAsync(){
    let items;
    let storeId = this.storeProvider.getCurrent().id;
    let category;
    for (let i = 0; i < this.itemsInCategories.length; i++) {
      category = this.itemsInCategories[i];
      items = await this.itemProvider.findByCategoryOnce(category.catId, storeId);
      category.items = items;
    }
  }

  toggleViewItems(i){
    this.itemsInCategories[i].show = !this.itemsInCategories[i].show;
  }

  dismiss(){
    this.viewCtrl.dismiss();
  }

  addItem(item){
    let modal = this.modalCtrl.create(ModalAddItemPage, {item:item, tableOpening:this.tableOpening, tableOpeningFamilyRef: this.tableOpeningFamilyRef});
    modal.onDidDismiss(() => {
    });
    modal.present();
  }





}
