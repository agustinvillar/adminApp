import { Component } from '@angular/core';
import { NavController, ActionSheetController, MenuController, Events, PopoverController } from 'ionic-angular';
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
import moment from 'moment';
import { LogProvider } from '../../providers/log/log';

 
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
  subscription: Subscription;
  categoriesSubscription:Subscription

  constructor(public nav: NavController, public actionSheetCtrl: ActionSheetController,
    public newCategoryProvider: NewCategoryProvider,
    public itemProvider: ItemProvider,
    public storeProvider: StoreProvider, public menu: MenuController, public events:Events,
    public userProvider:UserProvider, public categoryProvider: CategoryProvider, public popoverCtrl: PopoverController,
    public logProvider:LogProvider) {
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
    this.subscription = this.storeProvider.storeSubject.subscribe(res =>{
      this.categoryStore = storeProvider.getCategories();
      for (let cat of this.categoryStore) {
        var count = 0;
        let catId;
        cat.id?catId=cat.id:catId=cat.categoryId;
        if(catId){
          itemProvider.findByCategoryOnce(catId, cat.storeId).then(res => {
            let items:any = res;
            count = items.length;
            let activeItems = items.filter(function(item) {
              return item.isActive;
            });
            cat.itemCount = count;
            cat.itemActiveCount = activeItems.length;
            if (cat.itemCount == 0) {
              storeProvider.removeCategory(cat);
              this.logProvider.addError({
                newStore:this.storeProvider.getCurrent(),
                categoryRemoved:cat,
                storeId:this.storeProvider.getCurrent().id,
                userMail:this.userProvider.getCurrentUser().email,
                timeStamp:new Date(),
                page:'categories constructor',
                time:moment().format('YYYY-MM-DD HH:mm'),
              });
              this.categoryStore = storeProvider.getCategories();
            }
          });
        }
      }
    });
  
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
              this.logProvider.addError({
                newStore:this.storeProvider.getCurrent(),
                categoryRemoved:category,
                storeId:this.storeProvider.getCurrent().id,
                userMail:this.userProvider.getCurrentUser().email,
                timeStamp:new Date(),
                page:'categories eliminar',
                time:moment().format('YYYY-MM-DD HH:mm'),
              });
              this.itemProvider.removeByCategory(category.id, category.storeId);
              this.categoryProvider.getCategoryById(category.id).then(cat =>{
                let cate: any = cat;
                this.categoryProvider.deleteStoreInCategory(category.id, category.storeId, cate);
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
    let popover = this.popoverCtrl.create(CategoryPopOverPage, { category:category});
    popover.present({
      ev: myEvent,
    })
  }

  ionViewWillLeave(){
    if(this.subscription) this.subscription.unsubscribe();
  }

  openMenu() {
    this.menu.open();
  }
}
