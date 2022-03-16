import { Component } from '@angular/core';
import {
  ActionSheetController,
  Events,
  IonicPage,
  NavController,
  PopoverController,
} from 'ionic-angular';
import { Subscription } from 'rxjs';
import Swal from 'sweetalert2';
import * as Enums from '../../app/enums';
import { CategoryStore } from '../../models/categoryStore';
import { CustomCategory } from '../../models/customCategory';
import { Store } from '../../models/store';
import { AuditProvider } from '../../providers/audit/audit';
import { CommonCodeProvider } from '../../providers/common-code/common-code';
import {
  CATEGORY_IMAGES_PATH,
  DEFAULT_CUSTOM_CATEGORY_IMG,
  SIZE_IMG,
} from '../../providers/constants';
import { CustomCategoryProvider } from '../../providers/customCategory/customCategory';
import { ADMIN_PAGES } from '../../providers/pages';
import { StorageProvider } from '../../providers/storage/storage';
import { StoreProvider } from '../../providers/store/store';
import { ToastProvider } from '../../providers/toast/toast';
import { UserProvider } from '../../providers/user/user';
import { ImageStorage } from '../../models/imageStorage';

@IonicPage()
@Component({
  selector: 'page-categories-admin',
  templateUrl: 'categoriesAdmin.html',
})
export class CategoriesAdminPage {
  readonly DEFAULT_CUSTOM_CATEGORY_IMG: string = DEFAULT_CUSTOM_CATEGORY_IMG;
  public customCategories: Array<CustomCategory>;
  public catsSub: Subscription;
  public store: Store;
  public path = CATEGORY_IMAGES_PATH;
  public assets: ImageStorage[] = [];
  public cache: ImageStorage;
  public src: string = '';
  constructor(
    public userProvider: UserProvider,
    public storeProvider: StoreProvider,
    public popoverCtrl: PopoverController,
    public customCategoryProvider: CustomCategoryProvider,
    public toastProvider: ToastProvider,
    public nav: NavController,
    public actionSheetCtrl: ActionSheetController,
    public events: Events,
    public storageProvider: StorageProvider,
    public commonCodeProvider: CommonCodeProvider,
    private auditProvider: AuditProvider
  ) {
    this.store = storeProvider.getCurrent();
  }
  viewCat(customCategory) {
    this.nav.push(ADMIN_PAGES.CATEGORY_ADMIN_PAGE, {
      customCategory: customCategory,
    });
  }
  addCat() {
    this.nav.push(ADMIN_PAGES.CATEGORY_ADMIN_PAGE);
  }
  hasItems(customCategory) {
    let categoryStore: CategoryStore = this.storeProvider.getCustomCategoryById(
      customCategory.id
    );
    if (categoryStore && categoryStore.itemCount > 0) {
      this.alert(
        'La categoría no puede ser eliminada ya que tiene platos asignados.'
      );
      return true;
    }
    return false;
  }
  deleteCategory(customCategory) {
    this.auditProvider.saveCategoryRecord(
      this.store,
      customCategory,
      null,
      this.userProvider.getCurrentUser(),
      Enums.AuditActions.DELETE,
      Enums.AuditType.CUSTOM_CATEGORY
    );
    this.customCategoryProvider.remove(customCategory.id).then(() => {
      this.toastProvider.show('¡Categoría eliminada!');
    });
  }
  showOptions(customCategory) {
    let actionSheet = this.actionSheetCtrl.create({
      title: 'Acciones',
      buttons: [{
        text: 'Eliminar',
        role: 'destructive',
        handler: () => {
          if (!this.hasItems(customCategory)) {
            this.confirmDelete(customCategory);
          }
        },
      },
      {
        text: 'Cancelar',
        role: 'cancel',
      },
      ],
    });
    actionSheet.present();
  }
  confirmDelete(customCategory) {
    let msg = '¿Está seguro que desea eliminar? Esta acción es irreversible.';
    Swal({
      type: 'warning',
      title: '¡Atención!',
      html: '<div class="swalButtonContainer">' +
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
      this.deleteCategory(customCategory);
      Swal.close();
    });
    let btn2 = document.getElementById('btnGiveOptionsCancel');
    btn2.addEventListener('click', (e: Event) => {
      Swal.close();
    });
  }
  alert(msg) {
    Swal({
      type: 'info',
      title: 'Alerta',
      html: msg +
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
  async loadResizedImgs() {
    for (let i = 0; i < this.customCategories.length; i++) {
      let customCategory = this.customCategories[i];
      if (this.storageProvider.get(Enums.Locals.IMAGES)) {
        this.assets = JSON.parse(this.storageProvider.get(Enums.Locals.IMAGES));
      }
      this.cache = this.assets.filter((item) => item.name == customCategory.id && item.size ==  SIZE_IMG ? item : false)[0]
      if (this.cache) {
        customCategory.resizedPhoto = this.cache.url;
      } else {
        customCategory.resizedPhoto = await this.commonCodeProvider.getResizedImg(
          customCategory.photo,
          SIZE_IMG
        );
        if (customCategory.resizedPhoto) {
          this.assets.push({
            name: customCategory.id,
            size:  SIZE_IMG,
            url: customCategory.resizedPhoto
          });
          this.storageProvider.set(Enums.Locals.IMAGES, JSON.stringify(this.assets));
        }
      }
      var img = new Image();
      img.src = customCategory.resizedPhoto;
    }
  }
  ionViewWillLeave() {
    if (this.catsSub) this.catsSub.unsubscribe();
  }
  ionViewWillEnter() {
    this.catsSub = this.customCategoryProvider.all().subscribe(async (cats) => {
      this.customCategories = cats;
      await this.loadResizedImgs();
    });
  }
  presentPopover(myEvent, category) {
    let popover = this.popoverCtrl.create(ADMIN_PAGES.CUSTOM_CAT_POPOVER_PAGE, {
      category: category,
      store: this.store,
    });
    popover.present({
      ev: myEvent,
    });
    this.events.subscribe('CatDeleted', () => {
      popover.dismiss();
    });
  }
}