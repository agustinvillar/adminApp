import { Component } from '@angular/core';
import {
  ActionSheetController,
  Events,
  IonicPage,
  NavController,
  PopoverController
} from 'ionic-angular';
import { DragulaService } from 'ng2-dragula';
import { Subscription } from 'rxjs';
import Swal from 'sweetalert2';
import * as Enums from '../../app/enums';
import { Category } from '../../models/category';
import { CategoryStore } from '../../models/categoryStore';
import { NewCategory } from '../../models/newCategory';
import { Store } from '../../models/store';
import { GeneralProvider } from '../../providers/API/general/general';
import { AuditProvider } from '../../providers/audit/audit';
import { CategoryProvider } from '../../providers/category/category';
import { CommonCodeProvider } from '../../providers/common-code/common-code';
import { DEFAULT_ITEM_THUMB } from '../../providers/constants';
import { ItemProvider } from '../../providers/item/item';
import { LoadingProvider } from '../../providers/loading/loading';
import { LogProvider } from '../../providers/log/log';
import { NewCategoryProvider } from '../../providers/newCategory/newCategory';
import { ADMIN_PAGES } from '../../providers/pages';
import { StoreProvider } from '../../providers/store/store';
import { UserProvider } from '../../providers/user/user';

@IonicPage()
@Component({
  selector: 'page-categories',
  templateUrl: 'categories.html',
})

export class CategoriesPage {
  categories: Array < Category > ;
  categoryStore: Array < CategoryStore > ;
  categorys: Array < NewCategory > ;
  store: Store;
  subscription: Subscription;
  categoriesSubscription: Subscription;
  itemSubscription: Subscription;
  imageToShow: string = DEFAULT_ITEM_THUMB;
  orderChanged: boolean;
  constructor(
      public nav: NavController,
      public actionSheetCtrl: ActionSheetController,
      public newCategoryProvider: NewCategoryProvider,
      public itemProvider: ItemProvider,
      public storeProvider: StoreProvider,
      public events: Events,
      public userProvider: UserProvider,
      public categoryProvider: CategoryProvider,
      public popoverCtrl: PopoverController,
      public logProvider: LogProvider,
      public generalProvider: GeneralProvider,
      public commonCodeProvider: CommonCodeProvider,
      public auditProvider: AuditProvider,
      private dragulaService: DragulaService,
      private loadingProvider: LoadingProvider
  ) {
      this.store = storeProvider.getCurrent();
      this.categoriesSubscription = this.newCategoryProvider
          .all()
          .subscribe((cats) => {
              this.categorys = cats;
          });
      this.checkCategories();
      this.itemSubscription = this.itemProvider.itemSubject.subscribe((res) => {
          this.checkCategories();
      });
      this.dragulaService.destroy('categriesDrag');
      this.dragulaService.createGroup('categriesDrag', {
          revertOnSpill: true,
          accepts: (el, target, source, sibling) => {
              // To avoid dragging from right to left container
              return true;
          },
      });
      this.subscription = this.dragulaService.dropModel().subscribe((value) => {
          this.orderChanged = true;
      });
      this.destroySecDrag();
      this.createSecDrag();
  }
  destroySecDrag() {
      this.dragulaService.destroy('categriesDrag');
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
          cat.id ? (catId = cat.id) : (catId = cat.categoryId);
          if (catId) {
              let items = this.itemProvider.getAllItems().filter((it) => {
                  return it.categoryId == catId;
              });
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
      this.nav.push(ADMIN_PAGES.CATEGORY_DETAIL_PAGE, {
          category: cat
      });
  }
  addCat() {
      this.nav.push(ADMIN_PAGES.ITEM_DETAIL_PAGE, {
          categorys: this.categorys
      });
  }
  // show options
  showOptions(category) {
      let actionSheet = this.actionSheetCtrl.create({
          title: 'Acciones',
          buttons: [{
                  text: 'Eliminar',
                  role: 'destructive',
                  handler: () => {
                      // remove category
                      this.auditProvider.saveCategoryRecord(
                          this.store,
                          category,
                          null,
                          this.userProvider.getCurrentUser(),
                          Enums.AuditActions.DELETE,
                          Enums.AuditType.CATEGORY_STORE
                      );
                      this.storeProvider.removeCategory(category).then(() => {
                          this.logProvider.addError({
                              newStore: this.storeProvider.getCurrent(),
                              categoryRemoved: category,
                              storeId: this.storeProvider.getCurrent().id,
                              userMail: this.userProvider.getCurrentUser().email,
                              timeStamp: new Date(),
                              page: 'categories eliminar',
                              time: this.generalProvider
                                  .getCalculatedTime()
                                  .format('YYYY-MM-DD HH:mm'),
                          });
                          this.itemProvider.removeByCategory(
                              category,
                              this.store,
                              this.userProvider.getCurrentUser()
                          );
                          this.categoryProvider
                              .getCategoryById(
                                  category.id ? category.id : category.categoryId
                              )
                              .then(() => {
                                  this.categoryProvider.deleteStoreInCategory(
                                      category.id ? category.id : category.categoryId
                                  );
                              });
                      });
                  },
              },
              {
                  text: 'Cancelar',
                  role: 'cancel',
                  handler: () => {},
              },
          ],
      });
      actionSheet.present();
  }
  presentPopover(myEvent, category) {
      let popover = this.popoverCtrl.create(ADMIN_PAGES.CAT_POPOVER_PAGE, {
          category: category,
          store: this.store,
      });
      popover.present({
          ev: myEvent,
      });
  }
  applyOrderToCategoryStore() {
      this.commonCodeProvider.reOrderCategoryArray(this.categoryStore);
      this.store.categoryStore = this.categoryStore;
      return this.storeProvider.updateCategoryStoreArray(this.store);
  }
  ionViewCanLeave() {
      if (!this.orderChanged) return true;
      return this.canLeaveResult();
  }
  async canLeaveResult() {
      let resolveLeaving;
      const canLeave = new Promise < Boolean > (
          (resolve) => (resolveLeaving = resolve)
      );
      Swal({
          title: '¿Desea salir sin guardar el orden de las categorías?',
          type: 'question',
          html: '<br><br><div class="swalButtonContainer"><button id="btnCashConfirmationCancel" type="button" role="button"" class="customSwalBtnRed">' +
              'Descartar' +
              '</button>' +
              '<button id="btnCashConfirmationOk" type="button" role="button" class="customSwalBtnGreen" >' +
              'Guardar' +
              '</button><br></div>',
          showCancelButton: false,
          allowOutsideClick: false,
          showConfirmButton: false,
      });
      let btn = document.getElementById('btnCashConfirmationOk');
      btn.addEventListener('click', async (e: Event) => {
          Swal.close();
          await this.loadingProvider.present('guardando cambios ...');
          await this.applyOrderToCategoryStore();
          await this.loadingProvider.dismiss();
          this.orderChanged = false;
          resolveLeaving(true);
      });
      let btn2 = document.getElementById('btnCashConfirmationCancel');
      btn2.addEventListener('click', (e: Event) => {
          Swal.close();
          this.orderChanged = false;
          resolveLeaving(true);
      });
      return canLeave;
  }
  submit() {
      this.commonCodeProvider.showConfirmationSwal(
          '¿Desea guardar los cambios?',
          async () => {
              await this.loadingProvider.present('guardando cambios ...');
              await this.applyOrderToCategoryStore();
              await this.loadingProvider.dismiss();
              this.orderChanged = false;
          }
      );
  }
  ionViewWillEnter() {
      this.subscription = this.storeProvider.storeSubject.subscribe((res) => {
          this.categoryStore = res.categoryStore;
          this.checkCategories();
      });
      this.events.subscribe('saveCategoryOrder', () => {
          this.submit();
      });
  }
  ionViewWillLeave() {
      if (this.itemSubscription) this.itemSubscription.unsubscribe();
      if (this.categoriesSubscription) this.categoriesSubscription.unsubscribe();
      if (this.subscription) this.subscription.unsubscribe();
      this.categoryStore = this.storeProvider.getCategories();
      this.events.unsubscribe('saveCategoryOrder');
  }
  /**
   * get Icon image
   * @param image 
   * @returns 
   */
  getIcon(image) {
      let background = {};
      if (!image) {
          background = {
              'background-image': 'url(assets/img/categories/plato_cubiertos.png)'
          };
      } else {
          background = {
              'background-image': 'url(assets/img/categories/' + image + ')'
          };
      }
      return background;
  }
}