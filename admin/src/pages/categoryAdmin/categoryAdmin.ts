import { Component, ViewChild } from '@angular/core';
import { Events, NavParams, Navbar, NavController } from 'ionic-angular';
import { FormBuilder, Validators, FormControl, FormGroup } from "@angular/forms";
import Swal from 'sweetalert2';
import * as firebase from 'firebase'
import { UserProvider } from '../../providers/user/user';
import { NewCategory } from '../../models/newCategory';
import { NewCategoryProvider } from '../../providers/newCategory/newCategory';
import { CustomCategoryProvider } from '../../providers/customCategory/customCategory';
import { StoreProvider } from '../../providers/store/store';
import { CustomCategory } from '../../models/customCategory';
import { CategoryStore } from '../../models/categoryStore';
import { Subscription } from 'rxjs';
import { CategoriesAdminPage } from '../categoriesAdmin/categoriesAdmin';
import { ToastProvider } from '../../providers/toast/toast';
import { ItemProvider } from '../../providers/item/item';
import { LogProvider } from '../../providers/log/log';
import { CommonCodeProvider } from '../../providers/common-code/common-code';
import { GeneralProvider } from '../../providers/API/general/general';
import { User } from '../../models/user';
import { userType } from '../../app/enums';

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
  user:User;

  constructor(
    public navParams: NavParams, public formBuilder: FormBuilder, public nav: NavController,
    public newCategoryProvider: NewCategoryProvider, public userProvider: UserProvider,
    public customCategoryProvider: CustomCategoryProvider, public storeProvider: StoreProvider,
    public itemProvider: ItemProvider, public events: Events, public logProvider: LogProvider,
    public commonCodeProvider: CommonCodeProvider, public generalProvider: GeneralProvider,
    public toastProvider: ToastProvider
  ) {
    this.initCustomCategory();
    this.catsSub = newCategoryProvider.all().subscribe(categories => {
      this.categories = categories;
    });
    this.user = this.userProvider.getCurrentUser();
    this.initForm();
    this.events.subscribe('saveCategoryAdmin', () => { this.submit(); });
  }

  ionViewWillLeave() {
    this.events.unsubscribe('saveCategoryAdmin');
  }

  initCustomCategory() {
    let categoryParam = this.navParams.get('customCategory');
    this.customCategory = categoryParam ? categoryParam : this.customCategoryProvider.createDefaultCategory();
  }
  initForm() {
    this.categoryForm = this.formBuilder.group({
      name: new FormControl('', Validators.compose([Validators.required])),
      systemCategories: new FormControl('', Validators.compose([Validators.required]))
    });
  }

  goBack() {
    this.nav.pop();
  }

  validate() {
    try {
      if (!this.categoryForm.valid) {
        let controls = this.categoryForm.controls;
        if (!controls.name.valid) { throw 'Por favor ingrese un nombre de categoría correcto.' }
        if (!controls.systemCategories.valid) { throw 'Por favor seleccione al menos una categoría para filtro.'; }
      }
    } catch (error) {
      throw (error);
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
    this.commonCodeProvider.showConfirmationSwal('¡Atención!','Desea proseguir con los cambios?', () => {
      if (this.isEditing) {
        if (this.prevCustomCategory.name != this.customCategory.name || this.prevCustomCategory.photo != this.customCategory.photo) {
          let id = this.customCategory.id;
          this.customCategory.previous = this.prevCustomCategory;
          this.customCategoryProvider.update(id, this.customCategory, this.user.userType != userType.backoffice).then(() => {
            this.updateCategoryStore(id).then(() => {
              this.toastProvider.show('¡Categoría actualizada!');
              this.nav.pop();
            });
          });
        } else {
          this.nav.pop();
        }
      } else {
        this.customCategoryProvider.add(this.customCategory, this.user.userType != userType.backoffice).then(() => {
          this.toastProvider.show('¡Categoría creada!');
          this.nav.pop();
        });
      }
    });
  }

  updateCategoryStore(customCategoryId: string) {
    let categoryStore: CategoryStore = this.storeProvider.getCustomCategoryById(customCategoryId);
    if (!categoryStore) {
      return Promise.resolve();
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
        time: this.generalProvider.getCalculatedTime().format('YYYY-MM-DD HH:mm'),
      });
      return this.storeProvider.updateCustomCategoryStore(categoryStore);
    }
  }

  updateItems(categoryStore: CategoryStore) {
    let sub = this.itemProvider.findByCategory(categoryStore.categoryId).subscribe(items => {
      sub.unsubscribe();
      items.forEach(item => {
        item.category = categoryStore.name;
        item.categoryFilters = categoryStore.systemCategories;
        this.itemProvider.updateCategory(item.id, item);
      });
    });
  }

  chooseFile() {
    document.getElementById('category-thumb').click();
  }

  upload() {
    let storageRef = firebase.storage().ref();

    let file: File = (<HTMLInputElement>document.getElementById('category-thumb')).files[0];
    let supported: string[] = ['image/jpeg', 'image/jpg', 'image/png'];
    if (!supported.some(t => t == file.type.trim().toLowerCase())) {
      Swal({
        type: 'info',
        title: 'Problema con imagen',
        html: 'La imagen sólo puede ser del tipo JPEG, JPG o PNG' +
          '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsAccept" type="button" role="button"" class="customSwalBtnRed">' + 'Aceptar' + '</button>',
        showCancelButton: false,
        showConfirmButton: false,
      });
      let btn3 = document.getElementById("btnGiveOptionsAccept");
      btn3.addEventListener("click", () => {
        Swal.close();
      });
      return;
    }

    for (let selectedFile of [(<HTMLInputElement>document.getElementById('category-thumb')).files[0]]) {
      const filename = this.commonCodeProvider.cleanFileName(selectedFile.name)
      let path = '/images/' + new Date().getTime() + '-' + filename;
      let iRef = storageRef.child(path);
      iRef.put(selectedFile).then((snapshot) => {
        this.customCategory.photo = snapshot.downloadURL;
      });
    }
  }

  alert(msg) {
    Swal({
      type: 'info',
      title: 'Alerta',
      html: msg + '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsAccept" type="button" role="button"" class="customSwalBtnRed">' + 'Aceptar' + '</button>',
      showCancelButton: false,
      showConfirmButton: false
    });
    let btn = document.getElementById("btnGiveOptionsAccept");
    btn.addEventListener("click", () => {
      Swal.close();
    });
  }

  ionViewWillEnter() {
    this.isEditing = this.customCategory && this.customCategory.id ? true : false;
    this.prevCustomCategory = this.commonCodeProvider.cloneObject(this.customCategory);
  }

  // nav back button action
  ionViewDidEnter() {
    this.navBar.backButtonClick = () => {
      Swal({
        type: 'warning',
        title: '¡Atención!',
        html: '<div class="swalButtonContainer">'
          + '<h6>Si regresa los cambios no se guardarán.</h6>'
          + '<button id="btnGiveOptionsAccept" type="button" role="button"" class="customSwalBtnRed">'
          + 'Confirmar' + '</button>'
          + '<button id="btnGiveOptionsCancel" type="button" role="button"" class="customSwalBtnGreen">'
          + 'Cancelar' + '</button>'
          + '</div>'
        ,
        showCancelButton: false,
        allowOutsideClick: false,
        showConfirmButton: false,
      });
      let btn = document.getElementById("btnGiveOptionsAccept");
      btn.addEventListener("click", (e: Event) => {
        this.nav.setRoot(CategoriesAdminPage)
        Swal.close();
      });
      let btn2 = document.getElementById("btnGiveOptionsCancel");
      btn2.addEventListener("click", (e: Event) => {
        Swal.close();
      });
    };
  }

  ngOnDestroy() {
    this.catsSub.unsubscribe();
  }
}
