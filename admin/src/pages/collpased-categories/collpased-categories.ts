import { Component } from '@angular/core';
import { NavController, ActionSheetController, Events, PopoverController, Item } from 'ionic-angular';
import { CategoryDetailPage } from "../category-detail/category-detail";
import { NewCategoryProvider } from "../../providers/newCategory/newCategory";
import { ItemDetailPage } from "../item-detail/item-detail";
import { ItemProvider } from "../../providers/item/item";
import { StoreProvider } from "../../providers/store/store";
import { Category } from "../../models/category";
import { CategoryStore } from "../../models/categoryStore";
import { NewCategory } from "../../models/newCategory";
import { UserProvider } from '../../providers/user/user';
import { CategoryProvider } from '../../providers/category/category';
import { Subscription } from 'rxjs';
import { CategoryPopOverPage } from '../category-pop-over/category-pop-over';
import { DEFAULT_ITEM_THUMB } from "../../providers/constants";
import { LogProvider } from '../../providers/log/log';
import { GeneralProvider } from '../../providers/API/general/general';
import { CommonCodeProvider } from '../../providers/common-code/common-code';
import { Store } from '../../models/store';
import { ItemPopOverPage } from '../item-pop-over/item-pop-over';

/**
 * Generated class for the CollpasedCategoriesPage page.
 *
 * See https://ionicframework.com/docs/components/#navigation for more info on
 * Ionic pages and navigation.
 */
@Component({
  selector: 'page-collpased-categories',
  templateUrl: 'collpased-categories.html',
})
export class CollpasedCategoriesPage {
  categories: Array<Category>;
  categoryStore: Array<{ categoryStore: CategoryStore, items: any, showItems: boolean }>;
  categorys: Array<NewCategory>;
  store: Store;
  subscription: Subscription;
  categoriesSubscription: Subscription
  itemSubscription: Subscription;
  imageToShow: string = DEFAULT_ITEM_THUMB;

  constructor(
    public nav: NavController, public actionSheetCtrl: ActionSheetController, public newCategoryProvider: NewCategoryProvider,
    public itemProvider: ItemProvider, public storeProvider: StoreProvider, public events: Events,
    public userProvider: UserProvider, public categoryProvider: CategoryProvider, public popoverCtrl: PopoverController,
    public logProvider: LogProvider, public generalProvider: GeneralProvider, public commonCodeProvider: CommonCodeProvider
  ) {
    this.store = storeProvider.getCurrent();
    this.categoriesSubscription = this.newCategoryProvider.all().subscribe(cats => {
      this.categorys = cats;
    });
    this.checkCategories();
    this.itemSubscription = this.itemProvider.itemSubject.subscribe(res => {
      this.checkCategories();
    });
  }

  checkCategories() {
    this.categoryStore = [];
    let categoryStore = this.storeProvider.getCategories();
    for (let cat of categoryStore) {
      var count = 0;
      let catId;
      cat.id ? catId = cat.id : catId = cat.categoryId;
      if (catId) {
        let items = this.itemProvider.getAllItems().filter(it => {
          return it.categoryId == catId;
        })
        count = items.length;
        cat.itemCount = count;
        if (cat.itemCount == 0) {
          this.storeProvider.removeCategory(cat);
          categoryStore = this.storeProvider.getCategories();
        } else {
          this.categoryStore.push({
            categoryStore: cat,
            items: items,
            showItems: false,
          })
        }
      }
    }
  }

  showHideItems(cat) {
    cat.showItems = !cat.showItems;
  }

  presentPopover(myEvent, category) {
    let popover = this.popoverCtrl.create(CategoryPopOverPage, { category: category, store: this.store });
    popover.present({
      ev: myEvent,
    })
    popover.onWillDismiss(data => {
      if (data && data.addItemToCat) {
        this.nav.push(ItemDetailPage, { categorys: this.categorys });
        this.checkCategories();
      }
    })
  }

  presentItemPopover(myEvent, item) {
    let popover = this.popoverCtrl.create(ItemPopOverPage, { item: item });
    popover.present({
      ev: myEvent,
    })
    popover.onWillDismiss(data => {
      if (data && data.pushToItemPage) {
        this.nav.push(ItemDetailPage, { item: item });
      }
    })
  }


  ionViewDidLoad() {
    console.log('ionViewDidLoad CollpasedCategoriesPage');
  }

}
