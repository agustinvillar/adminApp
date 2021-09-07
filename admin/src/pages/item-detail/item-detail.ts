import { Component, ViewChild } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from "@angular/forms";
import { AngularFirestore } from 'angularfire2/firestore';
import * as firebase from 'firebase';
import { DomController, Events, IonicPage, Navbar, NavController, NavParams, ToastController } from 'ionic-angular';
import { Subscription } from 'rxjs';
import Swal from 'sweetalert2';
import * as Enums from '../../app/enums';
import { CategoryStore } from "../../models/categoryStore";
import { Item } from "../../models/item";
import { ItemVariableDetail } from '../../models/itemVariableDetail';
import { NewCategory } from "../../models/newCategory";
import { Promotion } from '../../models/promotion';
import { Store } from '../../models/store';
import { User } from '../../models/user';
import { GeneralProvider } from '../../providers/API/general/general';
import { CategoryProvider } from '../../providers/category/category';
import { CommonCodeProvider } from '../../providers/common-code/common-code';
import { DEFAULT_ITEM_THUMB } from '../../providers/constants';
import { CustomCategoryProvider } from '../../providers/customCategory/customCategory';
import * as errors from '../../providers/errors';
import { ExtraProvider } from "../../providers/extra/extra";
import { ItemProvider } from '../../providers/item/item';
import { LogProvider } from '../../providers/log/log';
import { NewCategoryProvider } from '../../providers/newCategory/newCategory';
import { ADMIN_PAGES } from '../../providers/pages';
import { StoreProvider } from '../../providers/store/store';
import { ToastProvider } from '../../providers/toast/toast';
import { UserProvider } from '../../providers/user/user';
import { FormasService } from '../../service/formas/formas.service';
import { IItemsCondimentos } from '../../service/item-condimentos/item-condimento.interface';
import { ItemsCondimentosService } from '../../service/item-condimentos/item-condimento.service';
import { AdicionalextraPage } from '../adicionalextra/adicionalextra';
import { LoadingProvider } from './../../providers/loading/loading';
@IonicPage()
@Component({
  selector: 'page-item-detail',
  templateUrl: 'item-detail.html',
})
export class ItemDetailPage {
  @ViewChild(Navbar) navBar: Navbar;

  isEditing = false;
  item: Item;
  items: Array<Item>;
  selectedItemExtras: Item;
  hideProm: boolean = true;
  categoryStore: CategoryStore;
  priceModifiedHour: string;
  itemForm: FormGroup;
  sizeForm = [];
  promotionForm = [];
  itemFb: Item;
  variationForm = [];
  store: Store;
  optionActiveHasOpts: boolean = false;
  user: User;
  currentNewCat: any;
  isFromCategoryCreated = false;
  click = 0;
  totalCategories: Array<NewCategory>;
  catsSub: Subscription;
  selectedCat: any;
  onlyLetters: RegExp = /[a-zA-Z]+/;
  onlyNumbers: RegExp = /^[0-9]+$/;
  discount: any;
  promName: string;
  promActive: boolean;
  myCategoriesTitle = errors.MY_CATEGORY_TITLE;
  menooCategoriesTitle = errors.SYSTEM_CATEGORY_TITLE;
  subjectSubscription: Subscription;
  itemSubscription: Subscription;
  amDeleting: boolean = false;
  prevItem: Item;
  priceTA: number;
  DatosDetalleItem: any;
  DatosDetalleItemAdicional: any;
  DatosAdicionalesItem: any;
  mForma: FormGroup;
  idStore: any
  DatosCondimentos: any;
  ItemIdVar: string;
  validatorCondimento: boolean = false;
  validatorAdicional: boolean = false;
  DatosExtras: any;
  BanderaOpcion: number;
  DatosCondimentosFormasVenta: any;
  restaurant: Store;

  constructor(
    public nav: NavController,
    public navParams: NavParams,
    public navCtrl: NavController,
    public formBuilder: FormBuilder,
    public itemProvider: ItemProvider,
    public storeProvider: StoreProvider,
    public userProvider: UserProvider,
    public events: Events,
    public toastProvider: ToastProvider,
    public serviceCoFormas: FormasService,
    public logProvider: LogProvider,
    public customCategoryProvider: CustomCategoryProvider,
    public categoryProvider: CategoryProvider,
    public newCategoryProvider: NewCategoryProvider,
    public generalProvider: GeneralProvider,
    public commonCodeProvider: CommonCodeProvider,
    public loadingProvider: LoadingProvider,
    private serviceItemsCondimentos: ItemsCondimentosService,
    public afs: AngularFirestore,
    public extraProvider: ExtraProvider,
    private toastr: ToastController,
    public domController: DomController

  ) {
    this.DetalleItemsById();
    this.BanderaOpcion = 0;
    this.idStore = this.storeProvider.getCurrent().id;
    this.DatosDetalleItem = [];
    this.DatosDetalleItemAdicional = [];
    this.DatosAdicionalesItem = [];
    this.ItemIdVar = '';
    this.store = storeProvider.getCurrent();
    this.user = userProvider.getCurrentUser();
    this.getAllCondimentosFormas();
    this.filterExtrasToShow();
    this.DetalleItemsAdicionalesById();
    // define form validator
    this.itemForm = formBuilder.group({
      name: new FormControl('', Validators.compose([Validators.required])),
      description: new FormControl(
        '',
        Validators.compose([Validators.pattern(this.onlyLetters)])
      ),
      price: new FormControl(
        '',
        Validators.compose([
          Validators.required,
          Validators.pattern(this.onlyNumbers),
        ])
      ),
      priceTA: new FormControl(
        '',
        Validators.compose([Validators.pattern(this.onlyNumbers)])
      ),
      category: new FormControl('', Validators.compose([Validators.required])),
      softId: new FormControl(
        '',
        Validators.compose([Validators.nullValidator])
      ),
      sectors: new FormControl(
        '',
        Validators.compose([Validators.nullValidator])
      ),
      recommended: new FormControl(''),
      takeAwayRecommended: new FormControl(''),
    });

    // set current editing item
    this.categoryProvider.returnAllCats().then((all) => {
      this.totalCategories = all;
      if (this.navParams.get('item')) {
        this.selectedCat = this.totalCategories.find((cat) => {
          return cat.id
            ? cat.id == this.item.categoryId
            : cat.categoryId == this.item.categoryId;
        });
        this.itemForm.controls.category.setValue(this.selectedCat);
      }
    });
    if (navParams.get('item')) {
      this.isEditing = true;
      this.item = navParams.get('item');
      if (this.item.promotions && this.item.promotions.name) {
        this.hideProm = false;
      }
      this.itemFb = Object.assign({}, this.item);
      this.prevItem = this.commonCodeProvider.cloneObject(this.item);
      this.itemFb = Object.assign({}, this.item);
      if (!this.item.promotions) {
        this.item.promotions = {
          name: '',
          discount: '',
          activated: false,
        };
      }
      if (!this.item.options) {
        this.item.options = [];
      }
      if (this.item.isActive === undefined) {
        this.item.isActive = true;
      }
      if (this.item.priceTA === undefined) {
        this.item.priceTA = this.item.price;
        this.priceTA = this.item.priceTA;
      } else {
        this.priceTA = this.item.priceTA;
      }
      if (this.item.takeAwayListRecomended === undefined)
        this.item.takeAwayListRecomended = false;
      if (this.item.recommended === undefined) {
        this.item.recommended = false;
      }
      for (let opt of this.item.options) {
        if (opt.active === undefined) {
          opt.active = true;
        }
        for (let op of opt.options) {
          if (op.active === undefined) {
            op.active = true;
          }
        }
      }
      this.itemForm.controls.priceTA.setValue(
        this.item.priceTA > 0 ? this.item.priceTA : this.item.price
      );
      this.subscribeIfNecesary(this.item.categoryId);
    } else {
      this.item = itemProvider.createNewDefaultItem();
      if (navParams.get('category')) {
        this.categoryStore = navParams.get('category');
        this.isFromCategoryCreated = true;
        this.selectedCat = this.categoryStore;
        this.itemForm.controls.category.setValue(this.categoryStore);
        this.item.category = this.categoryStore.name;
        this.categoryStore.id
          ? this.subscribeIfNecesary(this.categoryStore.id)
          : this.subscribeIfNecesary(this.categoryStore.categoryId);
      } else {
        this.categoryStore = this.storeProvider.defaultcategoryStore;
      }
    }
    this.items = this.itemProvider.getAllItemsWithExtras();

    this.events.subscribe('saveItemDetail', () => {
      this.submit();
    });
  }

  ionViewWillLoad() {
    (
      document.getElementById('kommunicate-widget-iframe') as HTMLElement
    ).style.display = 'none';
    (
      document.getElementById('kommunicate-widget-iframe') as HTMLElement
    ).style.visibility = 'hidden';
  }

  ionViewWillLeave() {
    if (this.itemSubscription) this.itemSubscription.unsubscribe();
    if (this.subjectSubscription) {
      this.subjectSubscription.unsubscribe();
    }
    if (this.catsSub) {
      this.catsSub.unsubscribe();
    }
    this.events.unsubscribe('saveItemDetail');
    (
      document.getElementById('kommunicate-widget-iframe') as HTMLElement
    ).style.display = 'block';
    (
      document.getElementById('kommunicate-widget-iframe') as HTMLElement
    ).style.visibility = 'visible';
  }

  subscribeIfNecesary(categoryId) {
    this.subjectSubscription = this.storeProvider.storeSubject.subscribe(
      (res) => {
        let categories = this.storeProvider.getCategories();
        let exists = categories.filter((cat) => {
          return cat.id ? cat.id == categoryId : cat.categoryId == categoryId;
        });
        if (exists.length == 0 && !this.amDeleting) {
          Swal({
            title: 'La categoría fue eliminada',
            text: errors.CATEGORY_DELETED,
            type: 'info',
            showConfirmButton: true,
            onClose: () => {
              this.nav.setRoot(ADMIN_PAGES.CATEGORIES_PAGE);
            },
          });
        }
      }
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
          'Salir' +
          '</button>' +
          '<button id="btnGiveOptionsCancel" type="button" role="button"" class="customSwalBtnGreen">' +
          'Cancelar' +
          '</button>' +
          '</div>',
        showCancelButton: false,
        showConfirmButton: false,
        allowOutsideClick: false,
      });

      let btn = document.getElementById('btnGiveOptionsAccept');
      btn.addEventListener('click', () => {
        if (this.isEditing) {
          this.nav.setRoot(ADMIN_PAGES.CATEGORIES_PAGE);
        } else {
          this.nav.pop();
        }
        Swal.close();
      });
      let btn2 = document.getElementById('btnGiveOptionsCancel');
      btn2.addEventListener('click', () => {
        Swal.close();
      });
    };
  }

  chooseFile() {
    document.getElementById('item-thumb').click();
  }

  upload() {
    this.loadingProvider.present('subiendo imagen ...');
    try {
      let storageRef = firebase.storage().ref();
      let file: File = (<HTMLInputElement>document.getElementById('item-thumb'))
        .files[0];
      let supported: string[] = ['image/jpeg', 'image/jpg', 'image/png'];

      if (!supported.some((t) => t == file.type.trim().toLowerCase())) {
        this.loadingProvider.dismiss();
        return Swal({
          type: 'info',
          title: 'Problema con imagen',
          html: 'La imagen sólo puede ser de tipo JPEG, JPG o PNG',
        });
      }

      for (let selectedFile of [
        (<HTMLInputElement>document.getElementById('item-thumb')).files[0],
      ]) {
        const filename = this.commonCodeProvider.cleanFileName(
          selectedFile.name
        );
        let path = '/images/' + new Date().getTime() + '-' + filename;
        let iRef = storageRef.child(path);
        iRef.put(selectedFile).then((snapshot) => {
          this.item.thumbnail = snapshot.downloadURL;
          this.loadingProvider.dismiss();
        });
      }
    } catch (e) {
      this.loadingProvider.dismiss();
      return Swal({
        type: 'info',
        title: 'Problema con imagen',
        text: e,
      });
    }
  }

  validateForm() {
    let controls = this.itemForm.controls;
    if (!this.itemForm.valid) {
      if (!controls.name.valid) throw errors.INVALID_NAME;
      else if (!controls.description.valid) throw errors.INVALID_DESCRIPTION;
      else if (!controls.price.valid) throw errors.INVALID_PRICE;
      else if (!controls.priceTA.valid) throw errors.INVALID_TA_PRICE;
      else if (!controls.category.valid) throw errors.PICK_CATEGORY;
      else throw errors.INVALID_FORM;
    } else {
      if (
        this.store.softIntegrated &&
        this.store.softId &&
        (controls.softId.value == null || controls.softId.value == '')
      )
        throw errors.INVALID_SOFTID;
      this.setVariationByFalvor();
      if (!this.priceTA || this.priceTA <= 0) this.priceTA = this.item.price;
      this.item.priceTA = Number(this.priceTA);
      if (
        this.store.isTakeAway &&
        this.user.isSuperUser &&
        controls.takeAwayRecommended.value != undefined
      )
        this.item.takeAwayListRecomended = controls.takeAwayRecommended.value;
      this.item.recommended = controls.recommended.value;
      if (
        (this.item.recommended || this.item.takeAwayListRecomended) &&
        (this.item.thumbnail == DEFAULT_ITEM_THUMB || !this.item.thumbnail)
      ) {
        throw errors.RECOMMENDED_DISH_NEED_PHOTO;
      }
      this.selectedCat = controls.category.value;
      if (!this.validatePriceNoZero(controls.price.value)) {
        throw errors.PRICE_CANT_BE_ZERO;
      }
      this.item.options.forEach((opt, i, array) => {
        let activeOptions = [];
        if (
          opt.selectMultiple &&
          opt.selectMinQty &&
          opt.options.length < opt.selectMinQty
        ) {
          throw errors.OPTIONS_MIN_QTY_BIGGER_THAN_LENGTH;
        }
        if (!opt.title || opt.title == '') {
          throw errors.OPTIONS_MUST_HAVE_TITLE;
        }
        this.optionActiveHasOpts = false;
        for (let op of opt.options) {
          if (!op.name || op.name == '') throw errors.OPTIONS_MUST_HAVE_NAME;
          if (opt.active) {
            if (op.active) {
              this.optionActiveHasOpts = true;
              activeOptions.push(op);
            }
          }
        }
        if (opt.selectMinQty) opt.selectMinQty = Math.abs(opt.selectMinQty);
        if (opt.selectMaxQty) opt.selectMaxQty = Math.abs(opt.selectMaxQty);

        if (
          opt.selectMultiple &&
          opt.selectMinQty &&
          opt.selectMaxQty &&
          Number(opt.selectMaxQty) <= Number(opt.selectMinQty)
        ) {
          throw errors.OPTIONS_MIN_QTY_BIGGER_THAN_MAX_QTY;
        }
        if (
          opt.selectMultiple &&
          !opt.allowsRepetition &&
          opt.selectMinQty &&
          activeOptions.length < opt.selectMinQty &&
          opt.active
        ) {
          throw errors.OPTIONS_MIN_ACTIVE_QTY;
        }
        if (
          opt.selectMultiple &&
          !opt.allowsRepetition &&
          opt.fixedQty &&
          activeOptions.length < opt.fixedQty &&
          opt.active
        ) {
          throw errors.OPTIONS_FIXED_ACTIVE_QTY;
        }
        if (
          opt.selectMultiple &&
          !opt.allowsRepetition &&
          opt.selectMaxQty &&
          activeOptions.length < opt.selectMaxQty &&
          opt.active
        ) {
          throw errors.OPTIONS_MAX_ACTIVE_QTY;
        }
        let zeroAmount = 0;
        opt.options.forEach((op, j, array) => {
          if (!op.name && !op.price) {
            throw errors.OPTIONS_NAME_AND_PRICE;
          }
          if (!this.validatePrice(Number(op.price)))
            throw 'Precio del extra ' + op.name + ' incorrecto.';

          if (Number(op.price) == 0) zeroAmount++;
          if (
            this.store.softIntegrated &&
            this.store.softName == Enums.SoftwareIntegration.SOFT_RESTAURANT &&
            (!op.softId || op.softId == '')
          ) {
            op.softId = null;
          }
        });
        let neededNumber;
        opt.selectMultiple && !opt.allowsRepetition
          ? opt.fixedQty
            ? (neededNumber = opt.fixedQty)
            : opt.selectMinQty
            ? (neededNumber = opt.selectMinQty)
            : (neededNumber = 1)
          : (neededNumber = 1);
        let neededText = neededNumber > 1 ? 'opciones' : 'opción';
        if (!opt.optionalSelect && neededNumber > zeroAmount)
          throw (
            'Por ser de elección obligatoria ' +
            (opt.allowsRepetition ? 'con repetición' : 'sin repetición') +
            ', al menos ' +
            neededNumber +
            ' ' +
            neededText +
            ' de ' +
            opt.title +
            ' debe tener valor cero.'
          );
        if (opt.options.length == 0) {
          throw errors.OPTIONS_AT_LEAST_ONE;
        }
        if (!this.optionActiveHasOpts && opt.active) {
          throw errors.OPTIONS_AT_LEAST_ONE_ACTIVE;
        }
      });
      if (this.item.promotions) {
        this.validatePromo(this.item.promotions);
      }
      if (
        this.item.promotions.activated &&
        !this.item.promotions.market &&
        !this.item.promotions.table &&
        !this.item.promotions.takeAway
      )
        throw errors.ERROR_PROMOTION_TYPE_UNDEFINED;
      if (!this.item.sectors && !controls.sectors.value) {
        this.item.sectors = [];
      }
    }
  }

  setVariationByFalvor() {
    if (this.item.options) {
      this.item.options.forEach((opt, i, array) => {
        if (opt.flavor) {
          switch (Number(opt.flavor)) {
            case 1:
              opt.optionalSelect = false;
              opt.selectMultiple = false;
              opt.fixedQty = 1;
              break;
            case 2:
              opt.optionalSelect = false;
              if (!opt.fixedQty) throw errors.OPTIONS_FIXED_QTY;
              try {
                opt.fixedQty = Math.abs(Number(opt.fixedQty));
              } catch (err) {
                throw errors.OPTIONS_FIXED_QTY_IS_NOT_NUMBER;
              }
              if (opt.fixedQty < 1) throw errors.OPTIONS_FIXED_QTY_OVER_ZERO;
              if (opt.selectMinQty) opt.selectMinQty = null;
              if (opt.selectMaxQty) opt.selectMaxQty = null;
              opt.selectMultiple = opt.fixedQty != 1;
              break;
            case 3:
              opt.optionalSelect = false;
              opt.selectMultiple = true;
              if (opt.fixedQty) opt.fixedQty = null;
              if (!opt.selectMinQty) throw errors.OPTIONS_NEED_MIN;
              try {
                opt.selectMinQty = Math.abs(Number(opt.selectMinQty));
              } catch (err) {
                throw errors.OPTIONS_MIN_QTY_IS_NOT_NUMBER;
              }
              if (opt.selectMinQty < 1) throw errors.OPTIONS_MIN_QTY_OVER_ZERO;
              try {
                if (opt.selectMaxQty)
                  opt.selectMaxQty = Math.abs(Number(opt.selectMaxQty));
              } catch (err) {
                throw errors.OPTIONS_MAX_QTY_IS_NOT_NUMBER;
              }
              if (opt.selectMaxQty && opt.selectMaxQty < 1)
                throw errors.OPTIONS_MAX_QTY_OVER_ZERO;
              break;
            case 4:
              opt.optionalSelect = true;
              opt.selectMultiple = false;
              break;
            case 5:
              opt.optionalSelect = true;
              opt.selectMultiple = true;
              if (opt.selectMinQty) opt.selectMinQty = null;
              try {
                if (opt.selectMaxQty)
                  opt.selectMaxQty = Math.abs(Number(opt.selectMaxQty));
              } catch (err) {
                throw errors.OPTIONS_MAX_QTY_IS_NOT_NUMBER;
              }
              if (opt.selectMaxQty && opt.selectMaxQty < 1)
                throw errors.OPTIONS_MAX_QTY_OVER_ZERO;
              break;
          }
        } else {
          throw errors.OPTIONS_NEED_OPTION_CONFIGURATION;
        }
      });
    }
  }

  disableOptionals() {
    for (let opt of this.item.options) {
      if (opt.active) {
        for (let op of opt.options) {
          op.active = true;
        }
      } else {
        for (let op of opt.options) {
          op.active = false;
        }
      }
    }
  }

  validateName(name: string) {
    if (name) {
      name = name.trim();
      let pattern: RegExp = /^[a-zA-Z0-9,.!? ]*$/;
      return pattern.test(name);
    }
  }
  validatePrice(price: number) {
    try {
      price = Number(price);
    } catch (error) {
      return false;
    }
    return price >= 0;
  }

  validatePriceNoZero(price: number) {
    try {
      price = Number(price);
    } catch (error) {
      return false;
    }
    return price > 0;
  }

  validatePromo(promo: Promotion) {
    if (!this.hideProm) {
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
    this.loadingProvider.present('guardando cambios ...');
    try {
      this.validateForm();
      if (this.isEditing) {
        this.events.unsubscribe('saveItemDetail');
        this.updateItem();
      }
      else if (this.isFromCategoryCreated) {
        this.events.unsubscribe('saveItemDetail');
        this.createItem();
      }
      else
        this.createItemAndCategory();
    } catch (error) {
      this.loadingProvider.dismiss();
      this.commonCodeProvider.showErrorMsg(error);
      return;
    }
  }

  updateItem() {
    if (this.user.userType != Enums.userType.backoffice && !this.isSame()) {
      this.confirmChangesAlert(
        '¿Está seguro de que los cambios que ingresó son correctos?',
        () => {
          this.updateItemCategory();
          this.itemProvider
            .updatePending(this.item.id, this.item, this.user)
            .then(() => {
              this.addPendingItemCountToCategory();
              this.loadingProvider.dismiss();
              this.showSuccessMsg(errors.ITEM_EDITING_SUCCESS_MSG);
            });
        }
      );
    } else if (
      this.user.userType == Enums.userType.backoffice ||
      !this.optionsAreSame()
    ) {
      this.evaluateCategoryAndUpdateAccordingly();
    } else {
      this.loadingProvider.dismiss();
      this.nav.pop();
    }
  }

  copyExtras() {
    if (this.selectedItemExtras) {
      this.commonCodeProvider.showConfirmationSwal(
        'Seguro que desea copiar los extras de ' + this.selectedItemExtras.name,
        () => {
          if (!this.item.options) this.item.options = [];
          this.commonCodeProvider.concatArray(
            this.item.options,
            this.selectedItemExtras.options
          );
        }
      );
    }
  }

  addPendingItemCountToCategory() {
    let catToChange = this.store.categoryStore.find((cat) => {
      return cat.id == this.item.categoryId;
    });
    if (catToChange) this.storeProvider.updateCategoryPending(catToChange);
  }

  evaluateCategoryAndUpdateAccordingly() {
    if (this.selectedCat && this.selectedCat.id == this.item.categoryId) {
      this.itemProvider.updateWithoutTime(this.item.id, this.item).then(() => {
        this.loadingProvider.dismiss();
        this.showSuccessMsg('¡Plato actualizado!');
      });
    } else {
      let catToChange = this.store.categoryStore.find((cat) => {
        return (
          cat.id == this.item.categoryId ||
          cat.categoryId == this.item.categoryId
        );
      });
      catToChange.itemCount--;
      if (catToChange.itemCount <= 0) {
        this.amDeleting = true;
      }
      this.storeProvider.updateCategoryStore(catToChange).then((res) => {
        this.updateItemCategory();
        this.itemProvider
          .updateWithoutTime(this.item.id, this.item)
          .then(() => {
            this.storeProvider.updateCategoryStore(this.selectedCat);
            this.categoryProvider.updateStoreInCategory(this.selectedCat.id);
            this.loadingProvider.dismiss();
            this.showSuccessMsg('¡Plato actualizado!');
          });
      });
    }
  }

  updateItemCategory() {
    this.item.category = this.selectedCat.name;
    if (!this.item.categoryFilters[0])
      this.item.categoryFilters[0] = {
        id: '',
        name: '',
        fileName: '',
        thumbnail: '',
        categoryId: '',
      };
    this.item.categoryFilters[0].id = this.selectedCat.id;
    this.item.categoryFilters[0].name = this.selectedCat.name;
    this.item.categoryFilters[0].fileName = this.selectedCat.photo;
    this.item.categoryFilters[0].thumbnail = this.selectedCat.thumbnail
      ? this.selectedCat.thumbnail
      : DEFAULT_ITEM_THUMB;
    this.item.categoryFilters[0].categoryId = this.selectedCat.id;
    this.item.categoryId = this.selectedCat.id;
  }

  createItem() {
    this.setCategoryToItem();
    if (this.user.userType != Enums.userType.backoffice) {
      this.itemProvider
        .addPending(this.item, this.user, Enums.itemAction.CREATE)
        .then((res) => {
          this.addPendingItemCountToCategory();
          this.loadingProvider.dismiss();
          this.showSuccessMsg(errors.ITEM_EDITING_SUCCESS_MSG);
        });
    } else {
      this.itemProvider.add(this.item).then(() => {
        this.loadingProvider.dismiss();
        this.showSuccessMsg('¡Plato creado!');
      });
    }
  }

  createItemAndCategory() {
    this.setCategoryValues();
    this.setCategoryToItem();
    if (this.user.userType != Enums.userType.backoffice) {
      this.storeProvider.addCategoryStoreWithPendingItem(this.categoryStore);
      this.itemProvider
        .addPending(this.item, this.user, Enums.itemAction.CREATE_NEW_CATEGORY)
        .then((res) => {
          this.addPendingItemCountToCategory();
          this.loadingProvider.dismiss();
          this.storeProvider.addedCategoryFirstTime = false;
          this.showSuccessMsg(errors.ITEM_EDITING_SUCCESS_MSG);
        });
    } else {
      this.storeProvider.addItem(this.categoryStore, this.item).then(() => {
        this.categoryProvider.updateStoreInCategory(
          this.categoryStore.categoryId
        );
        this.loadingProvider.dismiss();
        this.showSuccessMsg('¡Plato creado!');
      });
    }
  }

  setCategoryValues() {
    this.commonCodeProvider.reOrderCategoryArray(this.store.categoryStore);
    let catAux: any = this.selectedCat;
    this.categoryStore = catAux;
    this.categoryStore.categoryId = catAux.id;
    this.categoryStore.thumbnail = catAux.photo;
    this.categoryStore.orderInList = this.store.categoryStore.length;
    if (catAux.group && catAux.group === this.myCategoriesTitle) {
      this.categoryStore.customCategory = true;
    }
  }

  setCategoryToItem() {
    this.categoryStore.categoryId
      ? (this.item.categoryId = this.categoryStore.categoryId)
      : (this.item.categoryId = this.categoryStore.id);
    this.item.category = this.categoryStore.name;
    if (this.categoryStore.customCategory) {
      this.item.customCategory = this.categoryStore.customCategory;
      this.item.categoryFilters = this.categoryStore.systemCategories;
    } else {
      this.item.categoryFilters = [this.categoryStore];
    }
  }

  confirmChangesAlert(msg: string, callback) {
    Swal({
      title: msg,
      html:
        '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsAccept" type="button" role="button"" class="customSwalBtnGreen">' +
        'Aceptar' +
        '</button>' +
        '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsCancel" type="button" role="button"" class="customSwalBtnRed">' +
        'Cancelar' +
        '</button>',
      showCancelButton: false,
      showConfirmButton: false,
      allowOutsideClick: false,
    });

    let btn = document.getElementById('btnGiveOptionsAccept');
    btn.addEventListener('click', () => {
      this.priceModifiedHour = this.generalProvider
        .getCalculatedTime()
        .format('YYYY-MM-DD HH:mm:s a');
      callback();
      Swal.close();
    });
    let btn2 = document.getElementById('btnGiveOptionsCancel');
    btn2.addEventListener('click', () => {
      this.loadingProvider.dismiss();
      Swal.close();
    });
  }

  showSuccessMsg(msg: string) {
    this.toastProvider.showTop(msg);
    if (this.amDeleting) {
      this.navCtrl.remove(this.navCtrl.getActive().index - 1, 2);
    } else {
      this.nav.pop();
    }
  }

  addPromotion() {
    this.hideProm = false;
    this.click = 1;
    this.item.promotions = {
      name: '',
      discount: '0',
      activated: false,
    };
  }

  removePromotion() {
    this.click = 0;
    this.item.promotions = {
      name: '',
      discount: '0',
      activated: false,
    };
    this.hideProm = true;
  }

  // // add item variation
  addOption() {
    this.item.options.push({
      title: undefined,
      options: [],
      optionalSelect: true,
      selectMultiple: false,
      active: true,
    });
  }

  addSubOption(index) {
    this.item.options[index].options.push({
      name: undefined,
      price: 0,
      active: true,
      stockId: '',
      softId:
        this.store.softIntegrated &&
        this.store.softName == Enums.SoftwareIntegration.SOFT_RESTAURANT
          ? null
          : '',
    });
  }
  // remove variation from list
  removeOption(index) {
    let name =
      (this.item.options[index].title
        ? this.item.options[index].title
        : ' el opcional') + '?';
    this.commonCodeProvider.showConfirmationSwal(
      errors.WARNING_DELETE_OPTIONAL + name,
      () => {
        this.item.options.splice(index, 1);
      }
    );
  }
  removeSubOption(indexI, indexJ) {
    let name =
      (this.item.options[indexI].options[indexJ].name
        ? this.item.options[indexI].options[indexJ].name
        : ' el opcional') + '?';
    this.commonCodeProvider.showConfirmationSwal(
      errors.WARNING_DELETE_OPTIONAL + name,
      () => {
        this.item.options[indexI].options.splice(indexJ, 1);
      }
    );
  }

  getCategoryPhotoByName(catName) {
    let resultAux = this.totalCategories[0];
    this.totalCategories.forEach(function (value) {
      if (value.name == catName) {
        resultAux = value;
      }
    });
    return resultAux;
  }

  discountInput(input) {
    let porcentajes: RegExpExecArray = new RegExp(
      /[1-9][0-9]?(\.[0-9]{1,2})?/
    ).exec(input);
    if (!porcentajes) return '';
    let porcentaje: string =
      porcentajes.length > 0 &&
      Number(porcentajes[0]) <= 100 &&
      Number(porcentajes[0]) > 0
        ? porcentajes[0] + '%'
        : '';

    if (porcentaje.includes('.00')) porcentaje = porcentaje.replace('.00', '');

    return porcentaje;
  }

  ionViewWillEnter() {
    this.amDeleting = false;
  }

  goBack() {
    this.nav.pop();
  }

  isSame() {
    let baseItem =
      this.item.name == this.prevItem.name &&
      this.item.thumbnail == this.prevItem.thumbnail &&
      this.item.description == this.prevItem.description &&
      this.item.price == this.prevItem.price &&
      this.item.priceTA == this.prevItem.priceTA &&
      this.item.takeAwayListRecomended ==
        this.prevItem.takeAwayListRecomended &&
      this.item.options.length == this.prevItem.options.length &&
      this.selectedCat.id == this.item.categoryId &&
      this.item.recommended == this.prevItem.recommended &&
      this.item.promotions.discount == this.prevItem.promotions.discount &&
      this.item.promotions.name == this.prevItem.promotions.name &&
      this.item.promotions.activated == this.prevItem.promotions.activated &&
      this.item.promotions.takeAway == this.prevItem.promotions.takeAway &&
      this.item.promotions.table == this.prevItem.promotions.table &&
      this.item.softId == this.prevItem.softId;
    return baseItem ? this.isOptionsSame() && this.isSectorsSame() : false;
  }

  isSectorsSame() {
    if (
      this.item.sectors &&
      this.item.sectors.length > 0 &&
      (!this.prevItem.sectors ||
        this.item.sectors.length !== this.prevItem.sectors.length)
    )
      return false;

    for (let i = 0; i < this.item.sectors.length; i++) {
      if (this.item.sectors[i].id !== this.prevItem.sectors[i].id) return false;
    }
    return true;
  }

  isOptionsSame() {
    let isSame = true;
    let option;
    let prevOption;
    let opt;
    let prevOpt;
    for (let i = 0; i < this.item.options.length; i++) {
      option = this.item.options[i];
      prevOption = this.prevItem.options[i];
      isSame =
        isSame &&
        option &&
        prevOption &&
        option.title == prevOption.title &&
        option.allowsRepetition == prevOption.allowsRepetition &&
        option.flavor == prevOption.flavor &&
        option.optionalSelect == prevOption.optionalSelect &&
        option.selectMultiple == prevOption.selectMultiple &&
        option.selectMaxQty == prevOption.selectMaxQty &&
        option.selectMinQty == prevOption.selectMinQty &&
        option.fixedQty == prevOption.fixedQty &&
        option.description == prevOption.description;
      if (isSame) {
        for (let j = 0; j < option.options.length && isSame; j++) {
          opt = option.options[j];
          prevOpt = prevOption.options[j];
          isSame =
            isSame &&
            opt &&
            prevOpt &&
            opt.name == prevOpt.name &&
            opt.description == prevOpt.description &&
            (!option.optionalSelect || opt.price == prevOpt.price);
        }
      } else {

        return isSame;
      }
    }
    return isSame;
  }

  optionsAreSame() {
    let option;
    let prevOption;
    let opt;
    let prevOpt;
    for (let i = 0; i < this.item.options.length; i++) {
      option = this.item.options[i];
      prevOption = this.prevItem.options[i];
      if (option && prevOption && option.active == prevOption.active) {
        for (let j = 0; j < option.options.length; j++) {
          opt = option.options[j];
          prevOpt = prevOption.options[j];
          if (opt.active != prevOpt.active) return false;
        }
      } else {

        return false;
      }
    }
    return true;
  }

  //codigo

  DetalleItemsById() {
    this.BanderaOpcion = 0;
    let ItemId = this.navParams.get('item')
    //rpeubas
    // this.item = this.navParams.get('item');
    if (ItemId === undefined) {
      this.validatorCondimento = false;
    } else {
      this.validatorCondimento = true;
      this.serviceItemsCondimentos.AllxIdDetallesItems(ItemId.id, this.BanderaOpcion).then(data => {
        this.DatosDetalleItem = data;
        if (this.DatosDetalleItem.length == 0) {
          this.validatorCondimento = false;
        } else {
          this.validatorCondimento = true;
        }
      });
    }
  }

  DetalleItemsAdicionalesById() {
    this.BanderaOpcion = 1;
    let ItemId = this.navParams.get('item');
    if (ItemId === undefined) {
      this.validatorAdicional = false;
    } else {
      this.validatorAdicional = true;
      this.serviceItemsCondimentos.AllxIdDetallesItems(ItemId.id, this.BanderaOpcion).then(data => {
        this.DatosDetalleItemAdicional = data;
      });
    }
  }



  filterExtrasToShow() {
    this.restaurant = this.storeProvider.getCurrent();
    this.DatosExtras = this.restaurant.extras;
  }


  getAllCondimentosFormas() {
    this.serviceCoFormas.FormaVentCondimentosUnidad(this.idStore).then(data => {
      this.DatosCondimentosFormasVenta = data;
    });
  }


  addOptionCondimeto(opcion) {
    let ItemId = this.navParams.get('item');
    let option = {
      Adicional: opcion,
      ItemId: ItemId.id,
      FormaVentaId: (this.DatosDetalleItem.length > 0 ? this.DatosDetalleItem[0].FormaVentaId : -1),
      Cantidad: 0,
      StoreIdAux: this.idStore,
    };
    if (opcion === 0) {
      this.serviceItemsCondimentos.NewSingle(option).then(data => {
        this.DatosDetalleItem.push(data);
        if (this.DatosDetalleItem.length == 0) {
          this.validatorCondimento = false;
        } else {
          this.validatorCondimento = true;
        }
        this.presentToastCondimentoAdd();
      });
    } else {
      this.serviceItemsCondimentos.NewSingle(option).then(data => {
        this.DatosDetalleItemAdicional.push(data);
        this.presentToastCondimentoAdd();
      });
    }


  }


  Eliminar(ItemCondimentoId: string, opcion: number) {
    Swal({
      title: 'Eliminar',
      html: '¿Está seguro de que desea eliminar ?' +
        '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsAccept" type="button" role="button"" class="customSwalBtnGreen">' + 'Aceptar' + '</button>' +
        '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsCancel" type="button" role="button"" class="customSwalBtnRed">' + 'Cancelar' + '</button>',
      showConfirmButton: false
    });
    let btn = document.getElementById('btnGiveOptionsAccept');
    btn.addEventListener('click', () => {
      Swal.close();
      if (opcion === 0) {
        this.serviceItemsCondimentos.Delete(ItemCondimentoId).then(data => {
          this.DatosDetalleItem = this.DatosDetalleItem.filter((object: IItemsCondimentos) => object.ItemCondimentoId !== ItemCondimentoId);
          if (this.DatosDetalleItem.length == 0) {
            this.validatorCondimento = false;
          } else {
            this.validatorCondimento = true;
          }
        });
      } else {
        this.serviceItemsCondimentos.Delete(ItemCondimentoId).then(data => {
          this.DatosDetalleItemAdicional = this.DatosDetalleItemAdicional.filter((object: IItemsCondimentos) => object.ItemCondimentoId !== ItemCondimentoId);
        });
      }
    })
    let btn2 = document.getElementById('btnGiveOptionsCancel');
    btn2.addEventListener('click', () => {
      Swal.close();
    })
  }


  actualizar(opcion: number) {
    console.log(111)
    let Datos: any;
    if (opcion === 0) {
      Datos = this.DatosDetalleItem;
    } else {
      Datos = this.DatosDetalleItemAdicional;
    }
    this.serviceItemsCondimentos.UpdateArray(Datos).then(data => {
      this.presentToast();
    });
  }

  presentToast() {
    let toast = this.toastr.create({
      message: ' Actualizado Exitosamente',
      duration: 3000,
      position: 'top'
    });
    toast.onDidDismiss(() => {
      console.log('Dismissed toast');
    });
    toast.present();
  }



  presentToastCondimentoAdd() {
    let toast = this.toastr.create({
      message: 'Agregado Exitosamente',
      duration: 3000,
      position: 'top'
    });
    toast.onDidDismiss(() => {
      console.log('Dismissed toast');
    });
    toast.present();
  }

  verCondimentos(obj: ItemVariableDetail) {
    this.item = this.navParams.get('item');
    if (!obj.stockId) {
      let ref = this.afs.collection<Item>('itemsVariableDetails').ref.doc().id;
      obj.stockId = ref;
    }
    this.nav.push(AdicionalextraPage, { Datos: this.item, StockId: obj.stockId });
  }

}
