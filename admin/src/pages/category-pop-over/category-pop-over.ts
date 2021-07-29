import { Component } from '@angular/core';
import {
  AlertController,
  Events,
  IonicPage,
  LoadingController,
  NavParams,
  ViewController,
} from 'ionic-angular';
import moment from 'moment';
import { Subscription } from 'rxjs';
import swal from 'sweetalert2';
import * as Enums from '../../app/enums';
import { CategoryStore } from '../../models/categoryStore';
import { NewCategory } from '../../models/newCategory';
import { AuditProvider } from '../../providers/audit/audit';
import { CategoryProvider } from '../../providers/category/category';
import { CommonCodeProvider } from '../../providers/common-code/common-code';
import { CustomCategoryProvider } from '../../providers/customCategory/customCategory';
import { CATEGORY_CANNOT_BE_THE_SAME } from '../../providers/errors';
import { ItemProvider } from '../../providers/item/item';
import { LoadingProvider } from '../../providers/loading/loading';
import { LogProvider } from '../../providers/log/log';
import { NewCategoryProvider } from '../../providers/newCategory/newCategory';
import { StoreProvider } from '../../providers/store/store';
import { UserProvider } from '../../providers/user/user';

@IonicPage()
@Component({
  selector: 'page-category-pop-over',
  templateUrl: 'category-pop-over.html',
})
export class CategoryPopOverPage {
  category: any;
  store: any;
  pinMenu: boolean;
  selectedCat: any;
  totalCategories: Array<NewCategory>;
  myCategoriesTitle = 'Mis categorías';
  menooCategoriesTitle = 'Categorías Menoo';
  catsSub: Subscription;
  categoryStore: CategoryStore;
  isSuper: boolean;

  constructor(
    public navParams: NavParams,
    public viewCtrl: ViewController,
    public loadingCtrl: LoadingController,
    public storeProvider: StoreProvider,
    public events: Events,
    public userProvider: UserProvider,
    public itemProvider: ItemProvider,
    public categoryProvider: CategoryProvider,
    public logProvider: LogProvider,
    public newCategoryProvider: NewCategoryProvider,
    public alertCtrl: AlertController,
    public customCategoryProvider: CustomCategoryProvider,
    public commonProvider: CommonCodeProvider,
    public auditProvider: AuditProvider,
    public loadingProvider: LoadingProvider
  ) {
    this.pinMenu = this.userProvider.getPinUnPin();
    this.category = this.navParams.get('category');
    this.store = this.navParams.get('store');
    this.events.subscribe('pinUnPin', (value) => {
      this.pinMenu = value;
    });
    this.setAvailableCategories();
    userProvider.authenticated.subscribe((user) => {
      this.isSuper = user.isSuperUser;
    });
  }

  deleteCategory() {
    const alert = this.alertCtrl.create({
      title: 'Atención!',
      subTitle: `Borrar categoría ${this.category.name}`,
      message: 'Para confirmar el borrado, escriba el nombre de la categoría.',
      inputs: [{ type: 'text', placeholder: ' nombre', name: 'category' }],
      buttons: [
        {
          text: 'Borrar',
          handler: (e) => {
            if (e.category.trim() === this.category.name.trim()) {
              let loader = this.loadingCtrl.create({
                content: 'Borrando categoría ...',
              });
              loader.present();
              this.auditProvider.saveCategoryRecord(
                this.store,
                this.category,
                null,
                this.userProvider.getCurrentUser(),
                Enums.AuditActions.DELETE,
                Enums.AuditType.CATEGORY_STORE
              );
              this.storeProvider
                .removeCategory(this.category)
                .then(async () => {
                  this.store = await this.storeProvider.getStoreById(
                    this.store.id
                  );
                  this.logProvider.addError({
                    newStore: this.store,
                    categoryRemoved: this.category,
                    storeId: this.store.id,
                    userMail: this.userProvider.getCurrentUser().email,
                    timeStamp: new Date(),
                    page: 'category-pop-over deletecategory',
                    time: moment().format('YYYY-MM-DD HH:mm'),
                  });
                  this.itemProvider.removeByCategory(
                    this.category,
                    this.store,
                    this.userProvider.getCurrentUser()
                  );
                  this.itemProvider.removeCategoryPending(
                    this.category.categoryId
                      ? this.category.categoryId
                      : this.category.id
                  );
                  this.categoryProvider.deleteStoreInCategory(
                    this.category.categoryId
                      ? this.category.categoryId
                      : this.category.id
                  );
                  loader.dismiss();
                });
              this.viewCtrl.dismiss();
            } else {
              this.commonProvider.showErrorMsg('Nombres no coinciden');
            }
          },
        },
        {
          text: 'Cancelar',
          role: 'cancel',
          handler: () => {},
        },
      ],
    });
    alert.present();
  }

  deactivate() {
    this.storeProvider.updateActive(this.category, false);
    this.viewCtrl.dismiss();
  }

  activate() {
    this.storeProvider.updateActive(this.category, true);
    this.viewCtrl.dismiss();
  }

  moveItems(event) {
    if (event && event.component && event.component.value && this.selectedCat) {
      if (this.category.id != this.selectedCat.id) {
        swal({
          type: 'question',
          title:
            '¿Seguro quiere mover todos los items de la categoría ' +
            this.category.name +
            ' a la categoría ' +
            this.selectedCat.name +
            '?',
          html:
            '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsAccept" type="button" role="button"" class="customSwalBtnGreen">' +
            'Aceptar' +
            '</button>' +
            '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsCancell" type="button" role="button"" class="customSwalBtnRed">' +
            'Cancelar' +
            '</button>',
          showCancelButton: false,
          showConfirmButton: false,
        });
        let btn = document.getElementById('btnGiveOptionsAccept');
        btn.addEventListener('click', () => {
          this.loadingProvider.present('Moviendo platos');
          swal.close();
          this.viewCtrl.dismiss();
          let sub = this.itemProvider
            .findByCategory(this.category.id)
            .subscribe(async (items) => {
              sub.unsubscribe();
              if (items && items.length > 0) {
                let categoryStoreToRemove = new CategoryStore();
                categoryStoreToRemove.id = this.category.id;
                this.auditProvider.saveCategoryRecord(
                  this.store,
                  this.category,
                  this.selectedCat,
                  this.userProvider.getCurrentUser(),
                  Enums.AuditActions.MOVE_CATEGORY,
                  Enums.AuditType.CATEGORY_STORE
                );
                await this.storeProvider.removeCategory(categoryStoreToRemove);
                this.setCategoryValues();
                await this.storeProvider.updateCategoryStore(
                  this.categoryStore
                );
                await this.auditProvider.saveItemRecord(
                  this.store,
                  items,
                  null,
                  this.userProvider.getCurrentUser(),
                  Enums.AuditActions.MOVE_CATEGORY,
                  Enums.AuditType.ITEM,
                  this.category,
                  this.selectedCat
                );
                await this.itemProvider.updateInBatch(items, this.selectedCat);
                this.loadingProvider.dismiss();
              }
            });
        });
        let btn1 = document.getElementById('btnGiveOptionsCancell');
        btn1.addEventListener('click', () => {
          swal.close();
          this.viewCtrl.dismiss();
        });
      } else {
        this.commonProvider.showErrorMsg(CATEGORY_CANNOT_BE_THE_SAME);
      }
    }
  }

  setAvailableCategories() {
    this.newCategoryProvider.getAll().then((res) => {
      let systemCategories: any = res;
      this.catsSub = this.customCategoryProvider.all().subscribe((cats) => {
        if (cats.length === 0) {
          this.totalCategories = systemCategories;
        } else {
          let customCategories: any = cats;
          customCategories.map((customCat) => {
            customCat.group = this.myCategoriesTitle;
            customCat.customCategory = true;
          });
          systemCategories.map((systemCat) => {
            systemCat.group = this.menooCategoriesTitle;
          });
          this.totalCategories = [...customCategories, ...systemCategories];
        }
      });
    });
  }

  ngOnDestroy() {
    if (this.catsSub) {
      this.catsSub.unsubscribe();
    }
  }

  applyOrderToCategoryStore() {
    this.commonProvider.reOrderCategoryArray(this.categoryStore);
    this.store.categoryStore = this.categoryStore;
    return this.storeProvider.updateCategoryStoreArray(this.store);
  }

  setCategoryValues() {
    if (this.selectedCat.storesWithCat)
      this.selectedCat.storesWithCat.push(this.store.id);
    else this.selectedCat.storesWithCat = [this.store.id];
    this.categoryStore = this.selectedCat;
    this.categoryStore.categoryId = this.selectedCat.id;
    this.categoryStore.id = this.selectedCat.id;

    let items = this.itemProvider.getAllItems().filter((it) => {
      return it.categoryId == this.selectedCat.id;
    });
    this.categoryStore.itemCount = items.length;
    if (this.category.itemCount)
      this.categoryStore.itemCount += Number(this.category.itemCount);
    if (
      this.selectedCat.group &&
      this.selectedCat.group === this.myCategoriesTitle
    ) {
      this.categoryStore.customCategory = true;
    }
  }
}
