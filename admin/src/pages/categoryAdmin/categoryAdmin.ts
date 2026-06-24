import { Component, ViewChild } from '@angular/core';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  Validators,
} from '@angular/forms';
import {
  Events,
  IonicPage,
  ModalController,
  Navbar,
  NavController,
  NavParams,
} from 'ionic-angular';
import { Subscription } from 'rxjs';
import Swal from 'sweetalert2';
import { userType } from '../../app/enums';
import { CategoryStore } from '../../models/categoryStore';
import { CustomCategory } from '../../models/customCategory';
import { NewCategory } from '../../models/newCategory';
import { User } from '../../models/user';
import { GeneralProvider } from '../../providers/API/general/general';
import { CommonCodeProvider } from '../../providers/common-code/common-code';
import { CATEGORY_IMAGES_PATH } from '../../providers/constants';
import { CustomCategoryProvider } from '../../providers/customCategory/customCategory';
import { ItemProvider } from '../../providers/item/item';
import { LogProvider } from '../../providers/log/log';
import { NewCategoryProvider } from '../../providers/newCategory/newCategory';
import { ADMIN_PAGES } from '../../providers/pages';
import { StoreProvider } from '../../providers/store/store';
import { ToastProvider } from '../../providers/toast/toast';
import { UserProvider } from '../../providers/user/user';
import { CategoriesAdminPage } from '../categoriesAdmin/categoriesAdmin';

@IonicPage()
@Component({
  selector: 'page-category-admin',
  templateUrl: 'categoryAdmin.html',
})
export class CategoryAdminPage {
  @ViewChild(Navbar) navBar: Navbar;
  categories: Array<NewCategory>;
  customCategory: CustomCategory;
  categoryForm: FormGroup;
  catsSub: Subscription;
  isEditing: boolean;
  prevCustomCategory: CustomCategory;
  user: User;
  path = CATEGORY_IMAGES_PATH;

  constructor(
    public navParams: NavParams,
    public formBuilder: FormBuilder,
    public nav: NavController,
    public newCategoryProvider: NewCategoryProvider,
    public userProvider: UserProvider,
    public customCategoryProvider: CustomCategoryProvider,
    public storeProvider: StoreProvider,
    public itemProvider: ItemProvider,
    public events: Events,
    public logProvider: LogProvider,
    public commonCodeProvider: CommonCodeProvider,
    public generalProvider: GeneralProvider,
    public toastProvider: ToastProvider,
    public modalCtrl: ModalController
  ) {
    this.initCustomCategory();
    this.catsSub = newCategoryProvider.all().subscribe((categories) => {
      this.categories = categories;
    });
    this.user = this.userProvider.getCurrentUser();
    this.initForm();
    this.events.subscribe('saveCategoryAdmin', () => {
      this.submit();
    });
  }

  ionViewWillLeave() {
    this.events.unsubscribe('saveCategoryAdmin');
  }

  initCustomCategory() {
    let categoryParam = this.navParams.get('customCategory');
    this.customCategory = categoryParam
      ? categoryParam
      : this.customCategoryProvider.createDefaultCategory();
  }
  initForm() {
    this.categoryForm = this.formBuilder.group({
      name: new FormControl('', Validators.compose([Validators.required])),
      systemCategories: new FormControl(
        '',
        Validators.compose([Validators.required])
      ),
    });
  }

  goBack() {
    this.nav.pop();
  }

  validate() {
    try {
      let controls = this.categoryForm.controls;
      if (!this.customCategory.fileName) {
        throw 'Por favor elija una imagen.';
      }
      if (!controls.name.valid) {
        throw 'Por favor ingrese un nombre de categoría correcto.';
      }
      if (!controls.systemCategories.valid) {
        throw 'Por favor seleccione al menos una categoría para filtro.';
      }
    } catch (error) {
      throw error;
    }
  }

  submit() {
    try {
      this.validate();
      this.updateStoreCustomCategories();
    } catch (error) {
      this.alert(error);
    }
  }

  updateStoreCustomCategories() {
    try {
      this.commonCodeProvider.showConfirmationSwal(
        '¿Desea proseguir con los cambios?',
        () => {
          if (this.isEditing) {
            if (
              this.prevCustomCategory.name != this.customCategory.name ||
              this.prevCustomCategory.photo != this.customCategory.photo ||
              this.prevCustomCategory.systemCategories !=
                this.customCategory.systemCategories
            ) {
              let id = this.customCategory.id;
              this.customCategory.previous = this.prevCustomCategory;
              this.customCategoryProvider
                .update(
                  id,
                  this.customCategory,
                  this.user.userType != userType.backoffice
                )
                .then(async () => {
                  await this.updateCategoryStore(id);
                  this.toastProvider.show('¡Categoría actualizada!');
                  this.nav.pop();
                });
            } else {
              this.nav.pop();
            }
          } else {
            this.customCategoryProvider
              .add(
                this.customCategory,
                this.user.userType != userType.backoffice
              )
              .then(() => {
                this.toastProvider.show('¡Categoría creada!');
                this.nav.pop();
              });
          }
        }
      );
    } catch (err) {}
  }

  updateCategoryStore(customCategoryId: string) {
    let categoryStore: CategoryStore =
      this.storeProvider.getCustomCategoryById(customCategoryId);
    if (!categoryStore) {
      return false;
    } else {
      categoryStore.name = this.customCategory.name;
      categoryStore.thumbnail = this.customCategory.photo;
      categoryStore.systemCategories = this.customCategory.systemCategories;
      this.updateItems(categoryStore);
      this.logProvider.addError({
        newStore: this.storeProvider.getCurrent(),
        storeId: this.storeProvider.getCurrent().id,
        updatesCategoryStore: categoryStore,
        userMail: this.userProvider.getCurrentUser().email,
        timeStamp: new Date(),
        page: 'categoryAdmin',
        time: this.generalProvider
          .getCalculatedTime()
          .format('YYYY-MM-DD HH:mm'),
      });
      return this.storeProvider.updateCustomCategoryStore(categoryStore);
    }
  }

  updateItems(categoryStore: CategoryStore) {
    let catId = categoryStore.categoryId ? categoryStore.categoryId : categoryStore.id;
    let sub = this.itemProvider
      .findByCategory(catId)
      .subscribe((items) => {
        sub.unsubscribe();
        items.forEach((item) => {
          item.category = categoryStore.name;
          item.categoryFilters = categoryStore.systemCategories;
          this.itemProvider.updateCategory(item.id, item);
        });
      });
  }

  chooseFile() {
    let modal = this.modalCtrl.create(ADMIN_PAGES.MODAL_CAT_PHOTO_PICKER_PAGE, {
      customCat: this.customCategory,
    });
    modal.present();
  }

  upload() {}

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

  ionViewWillEnter() {
    this.isEditing =
      this.customCategory && this.customCategory.id ? true : false;
    this.prevCustomCategory = this.commonCodeProvider.cloneObject(
      this.customCategory
    );
  }

  // nav back button action
  ionViewDidEnter() {
    this.navBar.backButtonClick = () => {
      Swal({
        type: 'warning',
        title: '¡Atención!',
        html:
          '<div class="swalButtonContainer">' +
          '<h6>Si regresa los cambios no se guardarán.</h6>' +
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
        this.nav.setRoot(CategoriesAdminPage);
        Swal.close();
      });
      let btn2 = document.getElementById('btnGiveOptionsCancel');
      btn2.addEventListener('click', (e: Event) => {
        Swal.close();
      });
    };
  }

  ngOnDestroy() {
    this.catsSub.unsubscribe();
  }
}
