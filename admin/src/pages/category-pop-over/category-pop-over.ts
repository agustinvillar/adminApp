import { Component } from '@angular/core';
import { NavParams, ViewController, Events, LoadingController } from 'ionic-angular';
import { StoreProvider } from '../../providers/store/store';
import { UserProvider } from '../../providers/user/user';
import { ItemProvider } from '../../providers/item/item';
import { CategoryProvider } from '../../providers/category/category';
import { PageTypeInterface } from '../interfaces/pageType';
import * as Enums from '../../app/enums';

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
export class CategoryPopOverPage implements PageTypeInterface{
  category: any;
  pinMenu: boolean;

  constructor(public navParams: NavParams, public viewCtrl: ViewController,
    public storeProvider: StoreProvider, public events: Events, public userProvider: UserProvider,
    public itemProvider:ItemProvider, public categoryProvider:CategoryProvider,public loadingCtrl: LoadingController) {
    this.pinMenu = this.userProvider.getPinUnPin();
    this.category = this.navParams.get('category')
    this.events.subscribe("pinUnPin", value => {
      this.pinMenu = value;
    });

  }

  deleteCategory() {
    let loader = this.loadingCtrl.create({
      content: 'Borrando categoria...',
    });
   loader.present();
    this.storeProvider.removeCategory(this.category).then(() => {
      this.itemProvider.removeByCategory(this.category.categoryId, this.category.storeId);
      this.categoryProvider.getCategoryById(this.category.categoryId).then(cat => {
        let cate: any = cat;
        this.categoryProvider.deleteStoreInCategory(this.category.categoryId, this.category.storeId, cate);
        loader.dismiss();
      })
    });
    this.viewCtrl.dismiss();
  }

  getType() {
    return Enums.PageType.Page
  }

}
