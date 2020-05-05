import { Component } from '@angular/core';
import { NavParams, ViewController, Events } from 'ionic-angular';
import { StoreProvider } from '../../providers/store/store';
import { CustomCategory } from '../../models/customCategory';
import { UserProvider } from '../../providers/user/user';
import { CustomCategoryProvider } from '../../providers/customCategory/customCategory';
import { PageTypeInterface } from '../interfaces/pageType';
import * as Enums from '../../app/enums';
import { ModalPage } from '../abstracts/modal';


@Component({
  selector: 'page-customCategoryPopOver',
  templateUrl: 'customCategoryPopOver.html',
})
export class CustomCategoryPopOverPage extends ModalPage implements PageTypeInterface{
  categories: Array<CustomCategory>;
  categoryId: any;
  pinMenu: boolean;

  constructor(public navParams: NavParams, public viewCtrl: ViewController,
    public storeProvider: StoreProvider, public events: Events, public userProvider:UserProvider,
    public customCategoryProvider: CustomCategoryProvider) {
      super(viewCtrl, events)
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

  getType() {
    return Enums.PageType.PopOver;
  }

}
