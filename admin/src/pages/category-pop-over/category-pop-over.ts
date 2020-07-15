import { Component } from '@angular/core';
import { NavParams, ViewController, Events, LoadingController } from 'ionic-angular';
import { StoreProvider } from '../../providers/store/store';
import { UserProvider } from '../../providers/user/user';
import { ItemProvider } from '../../providers/item/item';
import { CategoryProvider } from '../../providers/category/category';
import moment from 'moment';
import { LogProvider } from '../../providers/log/log';
import { GeneralProvider } from '../../providers/API/general/general';

/**
 * Generated class for the CategoryPopOverPage page.
 *
 * See https://ionicframework.com/docs/components/#navigation for more info on
 * Ionic pages and navigation.
 */

@Component({
  selector: 'page-category-pop-over',
  templateUrl: 'category-pop-over.html',
})
export class CategoryPopOverPage {
  category: any;
  pinMenu: boolean;

  constructor(public navParams: NavParams, public viewCtrl: ViewController,
    public storeProvider: StoreProvider, public events: Events, public userProvider: UserProvider,
    public itemProvider:ItemProvider, public categoryProvider:CategoryProvider,public loadingCtrl: LoadingController,
    public logProvider:LogProvider, public generalProvider:GeneralProvider) {
    this.pinMenu = this.userProvider.getPinUnPin();
    this.category = this.navParams.get('category')
    this.events.subscribe("pinUnPin", value => {
      this.pinMenu = value;
    });

  }

  deleteCategory() {
    let loader = this.loadingCtrl.create({
      content: 'Borrando categoría ...',
    });
    loader.present();
    this.storeProvider.removeCategory(this.category).then(() => {
      this.logProvider.addError({
        newStore: this.storeProvider.getCurrent(),
        categoryRemoved: this.category,
        storeId: this.storeProvider.getCurrent().id,
        userMail: this.userProvider.getCurrentUser().email,
        timeStamp: new Date(),
        page: 'category-pop-over deletecategory',
        time: moment().format('YYYY-MM-DD HH:mm'),
      });
      this.itemProvider.removeByCategory(this.category.categoryId?this.category.categoryId:this.category.id);
      this.itemProvider.removeCategoryPending(this.category.categoryId?this.category.categoryId:this.category.id);
      this.categoryProvider.deleteStoreInCategory(this.category.categoryId?this.category.categoryId:this.category.id);
      loader.dismiss();
    });
    this.viewCtrl.dismiss();
  }
}
