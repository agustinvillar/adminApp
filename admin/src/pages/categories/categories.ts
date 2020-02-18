import { Component } from '@angular/core';
import { NavController, ActionSheetController, MenuController, Events } from 'ionic-angular';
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
import { ScreenOrientation } from '@ionic-native/screen-orientation'

/*
  Generated class for the LoginPage page.

  See http://ionicframework.com/docs/v2/components/#navigation for more info on
  Ionic pages and navigation.
*/
@Component({
  selector: 'page-categories',
  templateUrl: 'categories.html',
})
export class CategoriesPage {
  categories: Array<Category>;
  categoryStore: Array<CategoryStore>;
  categorys: Array<NewCategory>;
  pinMenu:boolean;
  allBadges: any;

  constructor(public nav: NavController, public actionSheetCtrl: ActionSheetController,
    public newCategoryProvider: NewCategoryProvider,
    public itemProvider: ItemProvider,
    public storeProvider: StoreProvider, public menu: MenuController, public events:Events,
    public userProvider:UserProvider, public categoryProvider: CategoryProvider,
    private orientation: ScreenOrientation) {
      orientation.lock(orientation.ORIENTATIONS.PORTRAIT);
      this.events.subscribe('badges', (allbadges)=>{
        this.allBadges = allbadges;
      });
    this.pinMenu = this.userProvider.getPinUnPin();
    this.events.subscribe("pinUnPin", value => {
      this.pinMenu = value;
    });
    newCategoryProvider.all().subscribe(cats => {
      this.categorys = cats;
    });
    this.categoryStore = storeProvider.getCategories();
    for (let cat of this.categoryStore) {
      var count = 0;
      console.log('categorias', this.categoryStore);
      itemProvider.findByCategory(cat.categoryId, cat.storeId).subscribe(items => {
        count = items.length;
        let activeItems = items.filter(function(item) {
          return item.isActive;
        });
        cat.itemCount = count;
        cat.itemActiveCount = activeItems.length;
        if (cat.itemCount == 0) {
          storeProvider.removeCategory(cat);
          this.categoryStore = storeProvider.getCategories();
          console.log("mis categories", this.categoryStore);
        }
      });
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
            this.storeProvider.removeCategory(category).then(() => {
              this.itemProvider.removeByCategory(category.categoryId, category.storeId);
              this.categoryProvider.getCategoryById(category.categoryId).then(cat =>{
                let cate: any = cat;
                this.categoryProvider.deleteStoreInCategory(category.categoryId, category.storeId, cate);
              })
              this.categoryStore = this.storeProvider.getCategories();
            });

          }
        }, {
          text: 'Cancelar',
          role: 'cancel',
          handler: () => {
            console.log('Cancel clicked');
          }
        }
      ]
    });
    actionSheet.present();
  }

  openMenu() {
    this.menu.open();
  }
}
