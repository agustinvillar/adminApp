import { Component } from '@angular/core';
import { Events, IonicPage, NavParams, ViewController } from 'ionic-angular';
import Swal from 'sweetalert2';
import * as Enums from '../../app/enums';
import { CategoryStore } from '../../models/categoryStore';
import { CustomCategory } from '../../models/customCategory';
import { Store } from '../../models/store';
import { AuditProvider } from '../../providers/audit/audit';
import { CategoryProvider } from '../../providers/category/category';
import { CommonCodeProvider } from '../../providers/common-code/common-code';
import { CustomCategoryProvider } from '../../providers/customCategory/customCategory';
import { MSG_MENU_DELTE_CAT_WARNING } from '../../providers/errors';
import { ItemProvider } from '../../providers/item/item';
import { StoreProvider } from '../../providers/store/store';
import { ToastProvider } from '../../providers/toast/toast';
import { UserProvider } from '../../providers/user/user';

@IonicPage()
@Component({
  selector: 'page-customCategoryPopOver',
  templateUrl: 'customCategoryPopOver.html',
})
export class CustomCategoryPopOverPage {
  categories: Array<CustomCategory>;
  category: any;
  store: Store;

  constructor(
    public navParams: NavParams,
    public viewCtrl: ViewController,
    public storeProvider: StoreProvider,
    public events: Events,
    public userProvider: UserProvider,
    public toastProvider: ToastProvider,
    public customCategoryProvider: CustomCategoryProvider,
    private itemProvider: ItemProvider,
    private commonProvider: CommonCodeProvider,
    private categoryProvider: CategoryProvider,
    private auditProvider: AuditProvider
  ) {
    this.category = this.navParams.get('category');
    this.store = this.storeProvider.getCurrent();
  }

  validateMenus() {
    let missingItems;
    this.storeProvider.getPreLoadedMenusOnce().then((res) => {
      let allMenus: any = res;
      if (allMenus && allMenus.menu) {
        allMenus = allMenus.menu;
        this.itemProvider.findByStoreOnce(this.store.id).then((res) => {
          let items: any = res;
          let i = 0;
          let menu;
          this.categoryProvider.returnAllCats().then((all) => {
            let categories = all;
            categories = categories.filter((cat) => {
              return cat.id != this.category.id;
            });
            while (i < allMenus.length && !missingItems) {
              menu = allMenus[i];
              missingItems = this.itemProvider.validateMenuData(
                menu,
                categories,
                items
              );
              i++;
            }
            if (missingItems) {
              this.commonProvider.showConfirmationSwal(
                MSG_MENU_DELTE_CAT_WARNING,
                () => {
                  this.continueDeleteCategoryFlow(allMenus);
                }
              );
            } else {
              this.continueDeleteCategoryFlow(null);
            }
          });
        });
      } else {
        this.continueDeleteCategoryFlow(null);
      }
    });
  }

  continueDeleteCategoryFlow(allMenus) {
    this.deleteCategory(allMenus);
  }

  confirmDelete() {
    this.events.publish('CatDeleted');
    if (!this.hasItems()) {
      let msg = '¿Está seguro que desea eliminar? Esta acción es irreversible.';
      Swal({
        type: 'warning',
        title: '¡Atención!',
        html:
          '<div class="swalButtonContainer">' +
          '<h6>' +
          msg +
          '</h6>' +
          '<button id="btnGiveOptionsAccept" type="button" role="button"" class="customSwalBtnRed">' +
          'Confirmar' +
          '</button>' +
          '<button id="btnGiveOptionsCancel" type="button" role="button"" class="customSwalBtnGreen">' +
          'Cancelar' +
          '</button>' +
          '</div>',
        showCancelButton: false,
        allowOutsideClick: false,
        showConfirmButton: false,
      });
      let btn = document.getElementById('btnGiveOptionsAccept');
      btn.addEventListener('click', (e: Event) => {
        this.validateMenus();
        Swal.close();
      });
      let btn2 = document.getElementById('btnGiveOptionsCancel');
      btn2.addEventListener('click', (e: Event) => {
        Swal.close();
      });
    }
  }

  deleteCategory(allMenus) {
    this.auditProvider.saveCategoryRecord(
      this.store,
      this.category,
      null,
      this.userProvider.getCurrentUser(),
      Enums.AuditActions.DELETE,
      Enums.AuditType.CUSTOM_CATEGORY
    );
    this.customCategoryProvider.remove(this.category.id).then(() => {
      if (allMenus) {
        this.storeProvider.updatePreLoadedMenus(allMenus);
      }
      this.toastProvider.show('¡Categoría eliminada!');
    });
  }

  hasItems() {
    let categoryStore: CategoryStore = this.storeProvider.getCustomCategoryById(
      this.category.id
    );
    if (categoryStore && categoryStore.itemCount > 0) {
      this.alert(
        'La categoría no puede ser eliminada ya que tiene platos asignados.'
      );
      return true;
    }
    return false;
  }

  alert(msg) {
    Swal({
      type: 'info',
      title: 'Alerta',
      html:
        msg +
        '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsAccept" type="button" role="button"" class="customSwalBtnRed">' +
        'Aceptar' +
        '</button>',
      showCancelButton: false,
      showConfirmButton: false,
    });
    let btn = document.getElementById('btnGiveOptionsAccept');
    btn.addEventListener('click', () => {
      Swal.close();
    });
  }
}
