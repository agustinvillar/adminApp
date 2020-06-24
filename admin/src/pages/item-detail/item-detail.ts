import { Component, ViewChild } from '@angular/core';
import { NavController, NavParams, Navbar, Events, Loading, LoadingController } from 'ionic-angular';
import { FormBuilder, Validators, FormControl, FormGroup } from "@angular/forms";
import { ItemProvider } from "../../providers/item/item";
import { StoreProvider } from "../../providers/store/store";
import { Item } from "../../models/item";
import { NewCategory } from "../../models/newCategory";
import { CategoryStore } from "../../models/categoryStore";
import * as firebase from 'firebase'
import { Promotion } from '../../models/promotion';
import { CategoriesPage } from '../categories/categories';
import Swal from 'sweetalert2';
import moment from 'moment';
import { UserProvider } from '../../providers/user/user';
import { LogProvider } from '../../providers/log/log';
import { CustomCategoryProvider } from '../../providers/customCategory/customCategory';
import { Subscription } from 'rxjs';
import { ToastProvider } from '../../providers/toast/toast';
import { CategoryProvider } from '../../providers/category/category';
import { Category } from '../../models/category';
import { Store } from '../../models/store';
import { User } from '../../models/user';
import { DEFAULT_ITEM_THUMB } from '../../providers/constants';
import * as Enums from '../../app/enums';

@Component({
  selector: 'page-item-detail',
  templateUrl: 'item-detail.html',
})
export class ItemDetailPage {
  @ViewChild(Navbar) navBar: Navbar;
  isEditing = false;
  item: Item;
  hideProm: boolean = true;
  categoryStore: CategoryStore;
  priceModifiedHour: string;
  itemForm: FormGroup;
  sizeForm = [];
  promotionForm = [];
  itemFb: Item;
  variationForm = [];
  store: Store;
  user: User;
  currentNewCat: any;
  isFromCategoryCreated = false;
  click = 0;
  totalCategories: Array<NewCategory>;
  pinMenu: boolean;
  catsSub: Subscription;
  selectedCat: any;
  loading: Loading;
  onlyLetters: RegExp = /[a-zA-Z]+/;
  onlyNumbers: RegExp = /^[0-9]+$/;

  myCategoriesTitle = 'Mis categorías';
  menooCategoriesTitle = 'Categorías Menoo';
  subjectSubscription: Subscription;

  constructor(public nav: NavController, public navParams: NavParams, public formBuilder: FormBuilder,
    public itemProvider: ItemProvider, public storeProvider: StoreProvider, public userProvider: UserProvider,
    public events: Events, public toastProvider: ToastProvider, public logProvider: LogProvider,
    public customCategoryProvider: CustomCategoryProvider, public categoryProvider: CategoryProvider, public loadingCtrl: LoadingController) {

    this.pinMenu = this.userProvider.getPinUnPin();
    this.events.subscribe("pinUnPin", value => {
      this.pinMenu = value;
    });

    this.store = storeProvider.getCurrent();
    this.user = userProvider.getCurrentUser();


    // define form validator
    this.itemForm = formBuilder.group({
      name: new FormControl('', Validators.compose([Validators.required])),
      description: new FormControl('', Validators.compose([Validators.required, Validators.pattern(this.onlyLetters)])),
      price: new FormControl('', Validators.compose([Validators.required, Validators.pattern(this.onlyNumbers)])),
      category: new FormControl('', Validators.compose([Validators.required])),
      isActive: new FormControl('', Validators.compose([Validators.required])),
      softId: new FormControl('', Validators.compose([Validators.nullValidator])),
    });

    // set current editing item
    if (navParams.get('item')) {
      this.isEditing = true;
      this.item = navParams.get('item');
      if(this.item.promotions && this.item.promotions.name){
        this.hideProm = false;
      }
      this.itemFb = Object.assign({}, this.item);
      this.categoryProvider.getAllCategorys().then(all=>{
        let allcat: any = all;
        this.customCategoryProvider.getAllCustomCategories().then(allcustom =>{
          let allcatCustom: any = allcustom
          this.totalCategories = [...allcatCustom, ...allcat];
          this.totalCategories.sort(function(a, b) {
            if (a.name > b.name) {
              return 1;
            }
            if (a.name < b.name) {
              return -1;
            }
            return 0;
          });
        })
      });
      // need to set sizes and option as array
      // if (!this.item.sizes) {
      //   this.item.sizes = [];
      // }
      if (!this.item.options) {
        this.item.options = [];
      }
      if (this.item.isActive === undefined) {
        this.item.isActive = true;
      }
      this.subscribeIfNecesary(this.item.categoryId)
    } else {
      this.item = itemProvider.createNewDefaultItem();
      if (navParams.get('category')) {
        this.categoryStore = navParams.get('category');
        this.isFromCategoryCreated = true;
        this.item.category = this.categoryStore.name;
        this.subscribeIfNecesary(this.categoryStore.categoryId)
      }
      else {
        this.categoryStore = this.storeProvider.defaultcategoryStore;
        this.setAvailableCategories();
      }
    }
  }

  setAvailableCategories() {
    let systemCategories = this.navParams.get('categorys');
    this.catsSub = this.customCategoryProvider.all().subscribe(cats => {
      if (cats.length === 0) {
        this.totalCategories = systemCategories;
      } else {
        let customCategories: any = cats;
        customCategories.map(customCat => {
          customCat.group = this.myCategoriesTitle;
          customCat.customCategory = true;
        });
        systemCategories.map(systemCat => {
          systemCat.group = this.menooCategoriesTitle;
        });
        this.totalCategories = [...customCategories, ...systemCategories];
      }
    });
  }

  subscribeIfNecesary(categoryId){
    this.subjectSubscription = this.storeProvider.storeSubject.subscribe(res => {
      let categories = this.storeProvider.getCategories();
      let exists = categories.filter(cat => {
        return cat.id == categoryId;
      })
      if (exists.length == 0) {
        Swal({
          title: 'La categoría fue eliminada',
          text: 'Otro usuario ha borrado la categoría',
          type: 'info',
          showConfirmButton: true,
          onClose: () => {
            this.nav.setRoot(CategoriesPage);
          }
        })
      }
    });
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
          + 'Salir' + '</button>'
          + '<button id="btnGiveOptionsCancel" type="button" role="button"" class="customSwalBtnGreen">'
          + 'Cancelar' + '</button>'
          + '</div>'
        ,
        showCancelButton: false,
        showConfirmButton: false,
      });

      let btn = document.getElementById("btnGiveOptionsAccept");
      btn.addEventListener("click", (e: Event) => {
        if (this.isEditing) {
          this.nav.setRoot(CategoriesPage)
        } else {
          this.nav.pop();
        }
        Swal.close();
      });
      let btn2 = document.getElementById("btnGiveOptionsCancel");
      btn2.addEventListener("click", (e: Event) => {
        Swal.close();
      });
    };
  }

  chooseFile() {
    document.getElementById('item-thumb').click();
  }

  upload() {
    let storageRef = firebase.storage().ref();
    let file: File = (<HTMLInputElement>document.getElementById('item-thumb')).files[0];
    let supported: string[] = ['image/jpeg', 'image/jpg', 'image/png'];
    if (!supported.some(t => t == file.type.trim().toLowerCase())) {
      Swal({
        type: 'info',
        title: 'Problema con imagen',
        html: 'La imagen sólo puede ser de tipo JPEG, JPG o PNG' +
          '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsAccept" type="button" role="button"" class="customSwalBtnRed">' + 'Aceptar' + '</button>',
        showCancelButton: false,
        showConfirmButton: false,
      });
      let btn3 = document.getElementById("btnGiveOptionsAccept");
      btn3.addEventListener("click", (e: Event) => {
        Swal.close();
      });
      return;
    }

    for (let selectedFile of [(<HTMLInputElement>document.getElementById('item-thumb')).files[0]]) {
      let path = '/images/' + new Date().getTime() + '-' + selectedFile.name;
      let iRef = storageRef.child(path);
      iRef.put(selectedFile).then((snapshot) => {
        this.item.thumbnail = snapshot.downloadURL;
      });
    }
  }
  validateForm() {
    let controls = this.itemForm.controls;
    if (!this.itemForm.valid) {
      if (!controls.name.valid)
        throw 'Nombre no es válido';
      else if (!controls.description.valid)
        throw 'Descripción no es válida';
      else if (!controls.price.valid)
        throw 'Precio es incorrecto';
      else if (!controls.category.valid)
        throw 'Ingrese una categoría';
      else
        throw 'Formulario inválido';
    } else {
      this.selectedCat = controls.category.value;
      if (!this.validatePriceNoZero(controls.price.value)) {
        throw 'El precio debe ser un numero mayor a cero';
      }
      this.item.options.forEach((opt, i, array) => {
        if (!opt.title) {
          throw `Debe ingresar un título para la opción`;
        }
        opt.options.forEach((op, j, array) => {
          if (!op.name && !op.price) {
            this.removeSubOption(i, j);
          }
          else if (opt.optionalSelect) {
            if (!this.validatePrice(Number(op.price)))
              throw `Precio del extra ${op.name} no es correcto`;
          } else {
            op.price = 0;
          }
          if(this.store.softIntegrated && this.store.softName == Enums.SoftwareIntegration.SOFT_RESTAURANT && (!op.softId || op.softId == "")){
            throw `Debe ingresar un id de softRestaurant para la opción ${op.name}`;
          }
        });
        if (opt.options.length == 0) {
          throw `Debe tener al menos una opción`;
        }
      });
      if(this.item.promotions){
        this.validatePromo(this.item.promotions);
      }
    }
  }
  validateName(name: string) {
    if(name){
      name = name.trim();
      let pattern: RegExp = /^[a-zA-Z0-9,.!? ]*$/;
      return pattern.test(name)
    }
  }
  validatePrice(price: number) {
    try {
      price = Number(price);
    } catch (error) {
      return false;
    }
    return price >= 0
  }

  validatePriceNoZero(price: number) {
    try {
      price = Number(price);
    } catch (error) {
      return false;
    }
    return price > 0
  }

  validatePromo(promo: Promotion) {
    if(!this.hideProm){
      let regexNumber: RegExp = new RegExp(/^[1-9][0-9]?(\.[0-9]{1,2})?%$/);
        if (promo.name.trim().length == 0)
        throw `Nombre de promoción no es correcta ${promo.name}`;
      if (!regexNumber.test(promo.discount + ''))
        throw `Promoción tiene descuento incorrecto`;
      //Pass all validations
      promo.name = promo.name.trim();
    }
  }

  submit() {
    this.loading = this.loadingCtrl.create({
      content: 'guardando cambios ...',
    });
    this.loading.present();
    try {
      this.validateForm();
      if (this.isEditing)
        this.updateItem();
      else if (this.isFromCategoryCreated)
        this.createItem();
      else
        this.createItemAndCategory();
    } catch (error) {
      this.loading.dismiss();
      this.showErrorMsg(error);
      return;
    }
  }

  updateItem() {
    let timenow = moment(moment.now()).format('YYYY-MM-DD HH:mm:s a');
    let a = moment(this.item.priceModifiedHour, 'YYYY-MM-DD HH:mm:ss a');
    let b = moment(timenow, 'YYYY-MM-DD HH:mm:ss a');
    let timedif = moment.utc(a).diff(b, 'hours');
    if(!this.user.isSuperUser){
      if (this.itemFb.price != this.item.price) {
        if (this.item.priceModifiedHour) {
          if (timedif < -3) {
            this.confirmChangesAlert('¿Está seguro de que el precio ingresado es correcto?');
          } else {
            this.item.price = this.itemFb.price;
            throw ('Debe esperar al menos 3 horas antes de volver a editar el precio del plato');
          }
        } else {
          this.confirmChangesAlert('¿Está seguro de que los cambios que ingresó son correctos?');
        }
      } else {
        if(this.selectedCat && this.selectedCat == this.item.category){
          this.itemProvider.updateWithoutTime(this.item.id, this.item).then(() => {
            this.loading.dismiss();
            this.updateCategoryStoreItemCount();
            this.showSuccessMsg('¡Plato actualizado!');
          });
        }
        else{
          this.updateItemCategory();
          this.itemProvider.updateWithoutTime(this.item.id, this.item).then(() => {
            if(!this.storeProvider.categoryExists(this.selectedCat)){
              this.storeProvider.addCategoryStore(this.selectedCat);
            }
            this.categoryProvider.deleteStoreInCategory(this.selectedCat.id, this.item.storeId, this.selectedCat);
            this.categoryProvider.updateStoreInCategory(this.selectedCat.id, this.selectedCat, this.item.storeId);
            this.loading.dismiss();
            this.updateCategoryStoreItemCount();
            this.showSuccessMsg('¡Plato actualizado!');
          });
        }
      }
    } else {
      this.item.priceWithDiscount = this.calculatePriceIfDiscount();
      this.itemProvider.updateWithoutTime(this.item.id, this.item).then(() => {
        this.loading.dismiss();
        this.updateCategoryStoreItemCount();
        this.showSuccessMsg('¡Plato actualizado!');
      });
      if(this.selectedCat && this.selectedCat == this.item.category){
        this.itemProvider.updateWithoutTime(this.item.id, this.item).then(() => {
          this.loading.dismiss();
          this.updateCategoryStoreItemCount();
          this.showSuccessMsg('¡Plato actualizado!');
        });
      }
      else{
        this.updateItemCategory();
        this.itemProvider.updateWithoutTime(this.item.id, this.item).then(() => {
          if(!this.storeProvider.categoryExists(this.selectedCat)){
            this.storeProvider.addCategoryStore(this.selectedCat);
          }
          this.categoryProvider.deleteStoreInCategory(this.selectedCat.id, this.item.storeId, this.selectedCat);
          this.categoryProvider.updateStoreInCategory(this.selectedCat.id, this.selectedCat, this.item.storeId);
          this.loading.dismiss();
          this.updateCategoryStoreItemCount();
          this.showSuccessMsg('¡Plato actualizado!');
        });
      }
    }
  }

  updateItemCategory(){
    this.item.category = this.selectedCat.name;
    this.item.categoryFilters[0].id = this.selectedCat.id;
    this.item.categoryFilters[0].name = this.selectedCat.name;
    this.item.categoryFilters[0].fileName = this.selectedCat.photo;
    this.item.categoryFilters[0].thumbnail = this.selectedCat.thumbnail ? this.selectedCat.thumbnail : DEFAULT_ITEM_THUMB;
    this.item.categoryFilters[0].categoryId = this.selectedCat.id;
    this.item.categoryId = this.selectedCat.id;
  }

  calculatePriceIfDiscount(){
    if(this.item.promotions){
      if(this.item.promotions.activated){
        return (this.item.price - ((Number(this.item.promotions.discount.replace('%', '')) * this.item.price) / 100))
      }
    }
    return this.item.price;
  }

  createItem() {
    if (this.hideProm) {
      this.item.promotions = {
        name: '',
        discount: '0',
        activated: false
      };
    }
    this.setCategoryToItem();
    this.item.priceWithDiscount = this.calculatePriceIfDiscount();
    this.itemProvider.add(this.item).then(() => {
      this.updateCategoryStoreItemCount();
      this.loading.dismiss();
      this.showSuccessMsg('¡Plato creado!');
    });
  }

  createItemAndCategory() {
    if (this.hideProm) {
      this.item.promotions = {
        name: '',
        discount: '0',
        activated: false
      };
    }
    this.item.priceWithDiscount = this.calculatePriceIfDiscount();
    this.setCategoryValues();
    this.setCategoryToItem();
    this.storeProvider.addItem(this.categoryStore, this.item).then(() => {
    this.categoryProvider.updateStoreInCategory(this.categoryStore.categoryId, this.categoryStore, this.categoryStore.storeId);
    this.updateCategoryStoreItemCount();
    this.loading.dismiss();
    this.showSuccessMsg('¡Plato creado!');
    })
  }

  setCategoryValues() {
    let catAux: any = this.item.category;
    this.categoryStore = catAux;
    this.categoryStore.categoryId = catAux.id;
    this.categoryStore.thumbnail = catAux.photo;
    if (catAux.group && catAux.group === this.myCategoriesTitle) { this.categoryStore.customCategory = true; }
  }

  setCategoryToItem() {
    this.item.categoryId = this.categoryStore.categoryId;
    this.item.category = this.categoryStore.name;
    if (this.categoryStore.customCategory) {
      this.item.customCategory = this.categoryStore.customCategory;
      this.item.categoryFilters = this.categoryStore.systemCategories;
    } else {
      this.item.categoryFilters = [this.categoryStore];
    }
  }

  confirmChangesAlert(msg: string) {
    Swal({
      title: msg,
      html:
        '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsAccept" type="button" role="button"" class="customSwalBtnRed">' + 'Aceptar' + '</button>' +
        '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsCancel" type="button" role="button"" class="customSwalBtnRed">' + 'Cancelar' + '</button>',
      showCancelButton: false,
      showConfirmButton: false,
    });
    let btn = document.getElementById("btnGiveOptionsAccept");
    btn.addEventListener("click", () => {
      this.priceModifiedHour = moment(moment.now()).format('YYYY-MM-DD HH:mm:s a');
      this.item.priceWithDiscount = this.calculatePriceIfDiscount();
      this.itemProvider.update(this.item.id, this.item, this.priceModifiedHour).then(() => {
        this.updateCategoryStoreItemCount();
        this.loading.dismiss();
        this.showSuccessMsg('¡Plato actualizado!');
      });
      Swal.close();
    });
    let btn2 = document.getElementById("btnGiveOptionsCancel");
    btn2.addEventListener("click", () => {
      this.loading.dismiss();
      Swal.close();
    });
  }

  showSuccessMsg(msg: string) {
    this.toastProvider.show(msg);
    this.nav.pop();
  }

  showErrorMsg(error: string) {
    Swal({
      type: 'error',
      title: 'Error',
      html: error +
        '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsAccept" type="button" role="button"" class="customSwalBtnRed">' + 'Aceptar' + '</button>',
      showCancelButton: false,
      showConfirmButton: false,
    });
    let btn = document.getElementById("btnGiveOptionsAccept");
    btn.addEventListener("click", () => {
      Swal.close();
    });
  }

  addPromotion() {
    this.hideProm = false;
    this.click = 1;
    this.item.promotions = {
      name: '',
      discount: '0',
      activated: false,
    }
  }

  removePromotion() {
    this.click = 0;
    this.item.promotions = {
      name: '',
      discount: '0',
      activated: false,
    }
    this.hideProm = true;
  }

  // // add item variation
  addOption() {
    this.item.options.push({
      title: undefined,
      options: [],
      optionalSelect: true,
      selectMultiple: false,
    });
  }
  addSubOption(index) {
    this.item.options[index].options.push({
      name: undefined,
      price: undefined,
      softId: this.store.softIntegrated && this.store.softName == Enums.SoftwareIntegration.SOFT_RESTAURANT?undefined:'',
    });
  }
  // remove variation from list
  removeOption(index) {
    this.item.options.splice(index, 1);
  }
  removeSubOption(indexI, indexJ) {
    this.item.options[indexI].options.splice(indexJ, 1);
  }

  getCategoryPhotoByName(catName) {
    let resultAux = this.totalCategories[0];
    this.totalCategories.forEach(function(value) {
      if (value.name == catName) {
        resultAux = value;
      }
    });
    return resultAux;
  }

  discountInput(input) {
    let porcentajes: RegExpExecArray = new RegExp(/[1-9][0-9]?(\.[0-9]{1,2})?/).exec(input);

    if (!porcentajes)
      return "";
    let porcentaje: string = porcentajes.length > 0 && Number(porcentajes[0]) <= 100 && Number(porcentajes[0]) > 0 ? porcentajes[0] + "%" : "";

    if (porcentaje.includes(".00"))
      porcentaje = porcentaje.replace(".00", "");

    return porcentaje;
  }

  updateCategoryStoreItemCount() {
    let store = this.storeProvider.getCurrent();
    let categories = store.categoryStore.filter(cat => {
      return cat.id == this.item.categoryId;
    });
    categories.forEach(category => {
      let sub = this.itemProvider.findByCategory(category.id, store.id).subscribe(items => {
        sub.unsubscribe();
        let activeItems = items.filter(item => {
          return item.isActive;
        });
        category.itemCount = items.length;
        category.itemActiveCount = activeItems.length;
        this.storeProvider.updateCategoryStore(store.id, category);
        this.logProvider.addError({
          newStore:store,
          storeId:store.id,
          updatesCategoryStore:store.categoryStore,
          userMail:this.userProvider.getCurrentUser().email,
          timeStamp:new Date(),
          page:'item-detail',
          time:moment().format('YYYY-MM-DD HH:mm'),
        });
      });
    });
  }

  ngOnDestroy() {
    if (this.catsSub) { this.catsSub.unsubscribe(); }
  }

  ionViewWillLeave() {
    if(this.subjectSubscription){
      this.subjectSubscription  .unsubscribe();
    }
  }
}
