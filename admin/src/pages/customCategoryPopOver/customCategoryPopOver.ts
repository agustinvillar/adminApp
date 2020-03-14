import { Component } from '@angular/core';
import { NavParams, ViewController, Events } from 'ionic-angular';
import { StoreProvider } from '../../providers/store/store';
import { CustomCategory } from '../../models/customCategory';
import { UserProvider } from '../../providers/user/user';
import { CustomCategoryProvider } from '../../providers/customCategory/customCategory';


@Component({
  selector: 'page-customCategoryPopOver',
  templateUrl: 'customCategoryPopOver.html',
})
export class CustomCategoryPopOverPage {
  categories: Array<CustomCategory>;
  categoryId: any;
  pinMenu: boolean;

  constructor(public navParams: NavParams, public viewCtrl: ViewController,
    public storeProvider: StoreProvider, public events: Events, public userProvider:UserProvider,
    public customCategoryProvider: CustomCategoryProvider) {
      this.pinMenu = this.userProvider.getPinUnPin();
    this.categoryId = this.navParams.get('categoryId')
    this.events.subscribe("pinUnPin", value => {
      this.pinMenu = value;
    });

  }

  deleteTable() {
    this.customCategoryProvider.remove(this.categoryId);


    this.viewCtrl.dismiss();
  }
}
