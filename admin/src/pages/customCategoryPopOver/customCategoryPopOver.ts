import { Component } from '@angular/core';
import { NavParams, ViewController, Events } from 'ionic-angular';
import { StoreProvider } from '../../providers/store/store';
import { CustomCategory } from '../../models/customCategory';
import { UserProvider } from '../../providers/user/user';
import { CustomCategoryProvider } from '../../providers/customCategory/customCategory';
import { ItemProvider } from '../../providers/item/item';


@Component({
  selector: 'page-customCategoryPopOver',
  templateUrl: 'customCategoryPopOver.html',
})
export class CustomCategoryPopOverPage {
  categories: Array<CustomCategory>;
  store: any;
  category: any;
  pinMenu: boolean;

  constructor(public navParams: NavParams, public viewCtrl: ViewController,
    public storeProvider: StoreProvider, public events: Events, public userProvider:UserProvider,
    public customCategoryProvider: CustomCategoryProvider, public itemProvider: ItemProvider) {
      this.pinMenu = this.userProvider.getPinUnPin();
    this.category = this.navParams.get('category');
    this.store = this.navParams.get('store');
    this.events.subscribe("pinUnPin", value => {
      this.pinMenu = value;
    });
  }

  deleteTable() {
    this.customCategoryProvider.remove(this.category.id);
    this.viewCtrl.dismiss();
  }

  deactivate(){
    this.customCategoryProvider.updateActive(this.category.id, false);
    let sub = this.itemProvider.findByCustomCategory(this.category.id, this.store.id).subscribe(categories => {
      categories.forEach(cat => {
        this.itemProvider.updateActive(cat.id, false);
      });
      sub.unsubscribe();
    });
    this.viewCtrl.dismiss();
  }

  activate(){
    this.customCategoryProvider.updateActive(this.category.id, true);
    let sub = this.itemProvider.findByCustomCategory(this.category.id, this.store.id).subscribe(categories => {
      categories.forEach(cat => {
        this.itemProvider.updateActive(cat.id, true);
      });
      sub.unsubscribe();
    });
    this.viewCtrl.dismiss();
  }
}
