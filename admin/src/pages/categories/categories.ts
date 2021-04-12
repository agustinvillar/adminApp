import { Component } from '@angular/core';
import { NavController, ActionSheetController, Events, PopoverController } from 'ionic-angular';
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
import { AuditProvider } from '../../providers/audit/audit';
import * as Enums from '../../app/enums';
import { DragulaService } from 'ng2-dragula';


@Component({
  selector: 'page-categories',
  templateUrl: 'categories.html',
})
export class CategoriesPage {
  categories: Array<Category>;
  categoryStore: Array<CategoryStore>;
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
    public logProvider: LogProvider, public generalProvider: GeneralProvider, public commonCodeProvider: CommonCodeProvider,
    public auditProvider: AuditProvider, private dragulaService: DragulaService,
  ) {
    this.store = storeProvider.getCurrent();
    this.categoriesSubscription = this.newCategoryProvider.all().subscribe(cats => {
      this.categorys = cats;
    });
    this.checkCategories();
    this.itemSubscription = this.itemProvider.itemSubject.subscribe(res => {
      this.checkCategories();
    });
    this.dragulaService.destroy("categriesDrag");
    this.dragulaService.createGroup('categriesDrag', {
      revertOnSpill: true,
      accepts: (el, target, source, sibling) => {
        // To avoid dragging from right to left container
        return true;
      },
    });
    this.subscription = this.dragulaService.dropModel().subscribe((value) => {
      // if (value.name == "categriesDrag") {
      //   this.menu.categories = value.sourceModel;
      // } else {
      //   let cate = this.menu.categories[value.target.id]
      //   if (value.source.id == 'right') {
      //     let itemExists = cate.items.find(it => {
      //       return it.id == value.item.id;
      //     })
      //     if (!itemExists) cate.items.push({ id: value.item.id, name: value.item.name });
      //   }
      // }
    });
    this.destroySecDrag();
    this.createSecDrag();
  }

  destroySecDrag() {
    this.dragulaService.destroy("categriesDrag");
  }

  createSecDrag() {
    this.destroySecDrag();
    this.dragulaService.createGroup('categriesDrag', {
      revertOnSpill: true,
      accepts: (el, target, source, sibling) => {
        // To avoid dragging from right to left container
        return true;
      },
    });
  }

  checkCategories() {
    this.categoryStore = this.storeProvider.getCategories();
    for (let cat of this.categoryStore) {
      var count = 0;
      let catId;
      cat.id ? catId = cat.id : catId = cat.categoryId;
      if (catId) {
        let items = this.itemProvider.getAllItems().filter(it => {
          return it.categoryId == catId;
        })
        count = items.length;
        cat.itemCount = count;
        //PREVENT CATEGORY REMOVAL
        // if (cat.itemCount == 0 && cat.pendingItems == 0) {
        //   this.storeProvider.removeCategory(cat);
        //   this.categoryStore = this.storeProvider.getCategories();
        // }
      }
    }
  }

  viewCat(cat) {
    this.nav.push(CategoryDetailPage, { category: cat });
    this.categoryStore = this.storeProvider.getCategories();
  }

  addCat() {
    this.nav.push(ItemDetailPage, { categorys: this.categorys });
    this.categoryStore = this.storeProvider.getCategories();
  }

  // show options
  showOptions(category) {
    let actionSheet = this.actionSheetCtrl.create({
      title: 'Acciones',
      buttons: [
        {
          text: 'Eliminar',
          role: 'destructive',
          handler: () => {
            // remove category
            this.auditProvider.saveCategoryRecord(this.store, category, null, this.userProvider.getCurrentUser(), Enums.AuditActions.DELETE, Enums.AuditType.CATEGORY_STORE);
            this.storeProvider.removeCategory(category).then(() => {
              this.logProvider.addError({
                newStore: this.storeProvider.getCurrent(),
                categoryRemoved: category,
                storeId: this.storeProvider.getCurrent().id,
                userMail: this.userProvider.getCurrentUser().email,
                timeStamp: new Date(),
                page: 'categories eliminar',
                time: this.generalProvider.getCalculatedTime().format('YYYY-MM-DD HH:mm'),
              });
              this.itemProvider.removeByCategory(category, this.store, this.userProvider.getCurrentUser());
              this.categoryProvider.getCategoryById(category.id ? category.id : category.categoryId).then(cat => {
                let cate: any = cat;
                this.categoryProvider.deleteStoreInCategory(category.id ? category.id : category.categoryId);
              })
              this.categoryStore = this.storeProvider.getCategories();
            });
          }
        }, {
          text: 'Cancelar',
          role: 'cancel',
          handler: () => {
          }
        }
      ]
    });
    actionSheet.present();
  }

  presentPopover(myEvent, category) {
    let popover = this.popoverCtrl.create(CategoryPopOverPage, { category: category, store: this.store });
    popover.present({
      ev: myEvent,
    })
  }

  ionViewWillEnter() {
    this.subscription = this.storeProvider.storeSubject.subscribe(res => {
      this.categoryStore = res.categoryStore;
      this.checkCategories();
    });
  }

  ionViewWillLeave() {
    if (this.itemSubscription) this.itemSubscription.unsubscribe();
    if (this.categoriesSubscription) this.categoriesSubscription.unsubscribe();
    if (this.subscription) this.subscription.unsubscribe();
  }
}
