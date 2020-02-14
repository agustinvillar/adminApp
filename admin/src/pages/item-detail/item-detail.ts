import { Component, ViewChild } from '@angular/core';
import { NavController, NavParams, Navbar, Events } from 'ionic-angular';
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
import { IonicSelectableComponent } from 'ionic-selectable';
import { UserProvider } from '../../providers/user/user';
import { LogProvider } from '../../providers/log/log';
import { CategoryProvider } from '../../providers/category/category';
import { Category } from '../../models/category';
import { ScreenOrientation } from '@ionic-native/screen-orientation'

@Component({
  selector: 'page-item-detail',
  templateUrl: 'item-detail.html',
})
export class ItemDetailPage {
  @ViewChild(Navbar) navBar: Navbar;
  isEditing = false;
  item: Item;
  categoryStore: CategoryStore;
  priceModifiedHour: string;
  itemForm: FormGroup;
  sizeForm = [];
  promotionForm = [];
  itemFb: Item;
  variationForm = [];
  submitAttempt = false;
  currentNewCat: any;
  isFromCategoryCreated = false;
  onlyLetters: RegExp = /[a-zA-Z]+/;
  onlyNumbers: RegExp = /^[0-9]+$/;
  store: any;

  totalCategories: Array<NewCategory>;
  pinMenu: boolean;

  constructor(public nav: NavController, public navParams: NavParams, public formBuilder: FormBuilder,
    public itemProvider: ItemProvider, public storeProvider: StoreProvider,
    public events:Events, public userProvider:UserProvider, public logProvider: LogProvider,
    public categoryProvider: CategoryProvider, private orientation: ScreenOrientation) {
      orientation.lock(orientation.ORIENTATIONS.PORTRAIT);
      this.pinMenu = this.userProvider.getPinUnPin();
    this.events.subscribe("pinUnPin", value => {
      this.pinMenu = value;
    });

    this.store = navParams.get('store') ;

    // define form validator
    this.itemForm = formBuilder.group({
      name: new FormControl('', Validators.compose([Validators.required, Validators.pattern(this.onlyLetters)])),
      description: new FormControl('', Validators.compose([Validators.required, Validators.pattern(this.onlyLetters)])),
      price: new FormControl('', Validators.compose([Validators.required, Validators.pattern(this.onlyNumbers)])),
      category: new FormControl('', Validators.compose([Validators.required, Validators.pattern(this.onlyLetters)])),
      isActive: new FormControl('', Validators.compose([Validators.required])),
      swManagerIdItem: new FormControl('', Validators.compose([Validators.required, Validators.pattern(this.onlyNumbers)])),
    });

    // set current editing item
    if (navParams.get('item')) {
      this.isEditing = true;
      this.item = navParams.get('item');
      this.itemFb = Object.assign({}, this.item);

      // need to set sizes and option as array
      if (!this.item.sizes) {
        this.item.sizes = [];
      }
      if (!this.item.promotions) {
        this.item.promotions = [];
      }
      if (!this.item.variations) {
        this.item.variations = [];
      }
      if (this.item.isActive === undefined) {
        this.item.isActive = true;
      }
    } else {
      this.item = itemProvider.createNewDefaultItem();
      if (navParams.get('category')) {
        this.categoryStore = navParams.get('category');
        this.isFromCategoryCreated = true;
        this.item.category = this.categoryStore.name;
      }
      else {
        this.categoryStore = this.storeProvider.defaultcategoryStore;
      }
      this.totalCategories = navParams.get('categorys');
      this.totalCategories.sort(function(a, b) {
        if (a.name > b.name) {
          return 1;
        }
        if (a.name < b.name) {
          return -1;
        }
        return 0;
      });
      console.log('totalCategories', this.totalCategories);
    }

    if (this.isEditing || this.isFromCategoryCreated) {
      this.itemForm.removeControl('category');
    }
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

  // choose file for upload
  chooseFile() {
    document.getElementById('item-thumb').click();
  }

  // upload thumb for item
  upload() {
    // Create a root reference
    let storageRef = firebase.storage().ref();
    //Validates extension
    let file: File = (<HTMLInputElement>document.getElementById('item-thumb')).files[0];
    let supported: string[] = ['image/jpeg', 'image/jpg', 'image/png'];
    if (!supported.some(t => t == file.type.trim().toLowerCase())) {
      Swal({
        type: 'info',
        title: 'Problema con Imagen',
        html: 'La imagen sólo puede ser del tipo JPEG, JPG o PNG' +
          '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsAccept" type="button" role="button"" class="customSwalBtnRed">' + 'Aceptar' + '</button>',
        showCancelButton: false,
        showConfirmButton: false,
      });
      let btn3 = document.getElementById("btnGiveOptionsAccept");
      btn3.addEventListener("click", (e: Event) => {
        Swal.close();
      });
    }

    for (let selectedFile of [(<HTMLInputElement>document.getElementById('item-thumb')).files[0]]) {
      let path = "/images/${selectedFile.name}";
      let iRef = storageRef.child(path);
      iRef.put(selectedFile).then((snapshot) => {
        this.item.thumbnail = snapshot.downloadURL;
      });
    }
  }
  valiidateForm() {
    if (!this.itemForm.valid) {
      let controls = this.itemForm.controls;
      if (!controls.name.valid)
        throw 'Nombre no es válido';
      if (!controls.description.valid)
        throw 'Descripción no es válida';
      if (!controls.price.valid)
        throw 'Precio es incorrecto';
      if (!controls.category.valid)
        throw 'Ingrese una categoria';
    }
    else {
      this.item.sizes.forEach(function(size, i, array) {

        //Removes the item if is empty
        if (!size.name && !size.price) {
          this.removeSize(i);
        }
        else {
          if (!this.validateName(size.name))
            throw `Nombre ${size.name} de tamaño es incorrecto`;
          if (!this.validatePrice(size.price))
            throw `Precio del tamaño ${size.name} no es correcto`;
        }

      }.bind(this));
      this.item.variations.forEach(function(variation, i, array) {

        //Removes the item if is empty
        if (!variation.name && !variation.price) {
          this.removeOption(i);
        }
        else {
          if (!this.validateName(variation.name))
            throw `Nombre ${variation.name} de extra es incorrecto`;
          if (!this.validatePrice(variation.price))
            throw `Precio del extra ${variation.name} no es correcto`;
        }

      }.bind(this));
      this.item.promotions.forEach(function(promo, i, array) {
        this.validatePromo(promo);
      }.bind(this));
    }
  }
  validateName(name: string) {
    name = name.trim();
    let pattern: RegExp = /^[a-zA-Z0-9 ]+$/;
    return pattern.test(name)
  }
  validatePrice(price: number) {
    try {
      price = Number(price);
    } catch (error) {
      return false;
    }
    return price >= 0
  }
  validatePromo(promo: Promotion) {
    let regexNumber: RegExp = new RegExp(/^[1-9][0-9]?(\.[0-9]{1,2})?%$/);
    if (promo.name.trim().length == 0)
      throw `Nombre de promoción no es correcta ${promo.name}`;
    if (!regexNumber.test(promo.discount + ''))
      throw `Promoción tiene descuento incorrecto`;
    //Pass all validations
    promo.name = promo.name.trim();
  }

  // submit form
  submit() {
    try {
      this.valiidateForm();
    } catch (error) {
      Swal({
        type: 'error',
        title: 'Error',
        html: error +
          '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsAccept" type="button" role="button"" class="customSwalBtnRed">' + 'Aceptar' + '</button>',
        showCancelButton: false,
        showConfirmButton: false,
      });
      let btn3 = document.getElementById("btnGiveOptionsAccept");
      btn3.addEventListener("click", (e: Event) => {
        Swal.close();
      });
    }
    this.submitAttempt = true;

    // update current item
    let updateCategoryCount = false;
    if (this.isEditing) {
      if (this.itemForm.valid) {
        let timenow = moment(moment.now()).format('YYYY-MM-DD HH:mm:s a');
        let a = moment(this.item.priceModifiedHour, 'YYYY-MM-DD HH:mm:ss a');
        let b = moment(timenow, 'YYYY-MM-DD HH:mm:ss a');
        let timedif = moment.utc(a).diff(b, 'hours');
        if (this.itemFb.price != this.item.price) {
          if (this.item.priceModifiedHour) {
            if (timedif < -3) {
              Swal({
                title: '¿Estas seguro de que el precio ingresado correctos?',
                html:
                  '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsAccept" type="button" role="button"" class="customSwalBtnRed">' + 'Aceptar' + '</button>' +
                  '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsCancel" type="button" role="button"" class="customSwalBtnRed">' + 'Cancelar' + '</button>',

                showCancelButton: false,
                showConfirmButton: false,
              });
              let btn = document.getElementById("btnGiveOptionsAccept");
              btn.addEventListener("click", (e: Event) => {
                this.priceModifiedHour = moment(moment.now()).format('YYYY-MM-DD HH:mm:s a');
                this.itemProvider.update(this.item.id, this.item, this.priceModifiedHour);
                updateCategoryCount = true;
                Swal.close();
              });
              let btn2 = document.getElementById("btnGiveOptionsCancel");
              btn2.addEventListener("click", (e: Event) => {
                Swal.close();
              });
            }
            else {
              Swal({
                title: 'Eror al Editar Plato',
                html: 'Debe esperar al menos 3 horas antes de volver a editar el precio del plato',
                showCancelButton: false,
                showConfirmButton: true
              })
              this.item.price = this.itemFb.price;
            }
          }
          else {
            Swal({
              title: '¿Estas seguro de que los cambios que ingresaste son correctos?',
              html:
                '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsAccept" type="button" role="button"" class="customSwalBtnRed">' + 'Aceptar' + '</button>' +
                '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsCancel" type="button" role="button"" class="customSwalBtnRed">' + 'Cancelar' + '</button>',

              showCancelButton: false,
              showConfirmButton: false,
            });
            let btn = document.getElementById("btnGiveOptionsAccept");
            btn.addEventListener("click", (e: Event) => {
              this.priceModifiedHour = moment(moment.now()).format('YYYY-MM-DD HH:mm:s a');
              this.itemProvider.update(this.item.id, this.item, this.priceModifiedHour);
              updateCategoryCount = true;
              Swal.close();
            });
            let btn2 = document.getElementById("btnGiveOptionsCancel");
            btn2.addEventListener("click", (e: Event) => {
              Swal.close();
            });
          }
        }
        else {
          this.itemProvider.updateWithoutTime(this.item.id, this.item);
          updateCategoryCount = true;
        }
      }

    } else {
      if (!this.isFromCategoryCreated) {
        if (this.itemForm.valid) {
          let catname: any = this.item.category;
          let catAux = this.getCategoryPhotoByName(catname.name);
          this.categoryStore.name = catname.name;
          this.categoryStore.itemCount = 1;
          this.categoryStore.itemActiveCount = this.item.isActive ? 1 : 0;
          this.categoryStore.categoryId = catAux.id;
          this.categoryStore.thumbnail = catAux.photo;

          new Promise((resolve, reject) => {
            //this.storeProvider.addCategoryStore(this.categoryStore);
            this.storeProvider.addItem(this.categoryStore, this.item);
            this.categoryProvider.getCategoryById(this.categoryStore.categoryId).then(cat =>{
              console.log('catttteeeetetetetetetete', cat)
              let cate: any = cat;
              this.categoryProvider.updateStoreInCategory(this.categoryStore.categoryId, cate, this.categoryStore.storeId);
            });
          });
          this.nav.pop();
        }
      }
      else {
        if (this.itemForm.valid) {
          this.item.categoryId = this.categoryStore.categoryId;
          this.itemProvider.add(this.item);
          updateCategoryCount = true;
        }
      }
    }
    if (updateCategoryCount) {
      this.updateCategoryStoreItemCount();
      this.nav.pop();
    }
  }

  // add sizes
  addSize() {
    this.item.sizes.push({
      name: undefined,
      price: undefined
    })
  }

  // remove size from list
  removeSize(index) {
    this.item.sizes.splice(index, 1);
  }

  addPromotion() {
    this.item.promotions.push({
      name: '',
      discount: 0,
      activated: false
    })
  }

  removePromotion(index) {
    this.item.promotions.splice(index, 1);
  }

  // add item variation
  addOption() {
    this.item.variations.push({
      name: undefined,
      price: undefined
    });
  }

  // remove variation from list
  removeOption(index) {
    this.item.variations.splice(index, 1);
  }
  categoryChange(event: {
    component: IonicSelectableComponent,
    value: any
  }) { }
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
    let category_id = this.item.categoryId;
    let categories = store.categoryStore.filter(function(cat) {
      return cat.categoryId == category_id;
    });
    categories.forEach(category => {
      this.itemProvider.findByCategory(category.categoryId, store.id).subscribe(items => {
        let activeItems = items.filter(function(item) {
          return item.isActive;
        });
        category.itemCount = items.length;
        category.itemActiveCount = activeItems.length;
        console.log(items.length);
        console.log(activeItems.length);
        console.log(store)
        this.storeProvider.updateCategoryStore(store);
      });
    })
  }
}
