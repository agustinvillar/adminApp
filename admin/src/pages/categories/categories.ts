import { Component } from '@angular/core';
import { NavController, ActionSheetController } from 'ionic-angular';
import { CategoryDetailPage } from "../category-detail/category-detail";
import { CategoryProvider } from "../../providers/category/category";
import { CategoryStoreProvider } from "../../providers/categoryStore/categoryStore";
import { NewCategoryProvider } from "../../providers/newCategory/newCategory";
import { ItemDetailPage } from "../item-detail/item-detail";
import { ItemProvider } from "../../providers/item/item";
import { StoreProvider } from "../../providers/store/store";
import { Category } from "../../models/category";
import { CategoryStore } from "../../models/categoryStore";
import { NewCategory } from "../../models/newCategory";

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

  constructor(public nav: NavController, public actionSheetCtrl: ActionSheetController,
              public categoryProvider: CategoryProvider, public newCategoryProvider: NewCategoryProvider,
              public itemProvider: ItemProvider, public categoryStoreProvider: CategoryStoreProvider,
              public storeProvider: StoreProvider) {
    // categoryProvider.all().subscribe(cats => {
    //   this.categories = cats;
    // });
    newCategoryProvider.all().subscribe(cats => {
      this.categorys = cats;
    });
    this.categoryStore = storeProvider.getCategories();
    for(let cat of this.categoryStore){
      var count = 0;

      itemProvider.findByCategory(cat.categoryId, cat.storeId).subscribe(items => {
      count = items.length;
      cat.itemCount = count;
      if(cat.itemCount==0){
      storeProvider.removeCategory(cat);
      this.categoryStore = storeProvider.getCategories();
      console.log("mis categories", this.categoryStore);
      }
     });
    }
  }
  viewCat(cat) {
    this.nav.push(CategoryDetailPage, {category: cat});
    this.categoryStore = this.storeProvider.getCategories();
  }

  addCat() {
    this.nav.push(ItemDetailPage, {categorys: this.categorys});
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
}
