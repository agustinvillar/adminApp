import { Component } from '@angular/core';
import * as firebase from 'firebase';
import {
  ActionSheetController,
  Events,
  IonicPage,
  LoadingController,
  NavController,
  NavParams,
  PopoverController
} from 'ionic-angular';
import { Subscription } from 'rxjs';
import Swal from 'sweetalert2';
import * as Enums from '../../app/enums';
import { Category } from '../../models/category';
import { CategoryStore } from '../../models/categoryStore';
import { Store } from '../../models/store';
import { GeneralProvider } from '../../providers/API/general/general';
import { CommonCodeProvider } from '../../providers/common-code/common-code';
import { DEFAULT_ITEM_THUMB, SIZE_IMG } from '../../providers/constants';
import {
  CATEGORY_DELETED,
  ERROR_CATEGORY_NAME_UNDEFINED,
  ERROR_PROMOTION_TYPE_UNDEFINED,
  ERROR_PROMOTION_UNDEFINED,
  ERROR_PROMO_DISCOUNT_NOT_VALID,
  ERROR_PROMO_NAME_NOT_VALID
} from '../../providers/errors';
import { ItemProvider } from '../../providers/item/item';
import { LoadingProvider } from '../../providers/loading/loading';
import { LogProvider } from '../../providers/log/log';
import { ADMIN_PAGES } from '../../providers/pages';
import { StoreProvider } from '../../providers/store/store';
import { ToastProvider } from '../../providers/toast/toast';
import { UserProvider } from '../../providers/user/user';
import { StorageProvider } from '../../providers/storage/storage';
import { ImageStorage } from '../../models/imageStorage';

@IonicPage()
@Component({
  selector: 'page-category-detail',
  templateUrl: 'category-detail.html',
})
export class CategoryDetailPage {
  readonly DEFAULT_ITEM_THUMB = DEFAULT_ITEM_THUMB;
  items: any;
  store: Store;
  category: Category;
  categoryForm: any;
  click = 0;
  isEditing = false;
  promotionForm = [];
  loading;
  pendingSubscription;
  defaultCategory: Category = {
    storeId: '',
    name: '',
    thumbnail: DEFAULT_ITEM_THUMB,
    itemCount: 0,
    promotions: {
      name: '',
      activated: false,
      discount: '0%',
    },
  };
  categoryStore: CategoryStore;
  hideProm: boolean = true;
  subjectSubscription: Subscription;
  itemSubscription: Subscription;
  imageToShow: string = DEFAULT_ITEM_THUMB;
  searchTerm: string;
  itemsFiltered: any;
  public assets: ImageStorage[] = [];
  public cache: ImageStorage;
  readonly imgSize = 200;
  constructor(
    public nav: NavController,
    public navParams: NavParams,
    public actionSheetCtrl: ActionSheetController,
    public itemProvider: ItemProvider,
    public commonCodeProvider: CommonCodeProvider,
    public storeProvider: StoreProvider,
    public events: Events,
    public userProvider: UserProvider,
    public popoverCtrl: PopoverController,
    public logProvider: LogProvider,
    public generalProvider: GeneralProvider,
    private loadingCtrl: LoadingController,
    private toastProvider: ToastProvider,
    public loadingProvider: LoadingProvider,
    public storageProvider: StorageProvider,
  ) { }
  ionViewWillLeave() {
    this.subjectSubscription.unsubscribe();
    if (this.pendingSubscription) {
      this.pendingSubscription.unsubscribe();
    }
    if (this.itemSubscription) this.itemSubscription.unsubscribe();
    this.events.unsubscribe('saveCategoryDetail');
  }
  ionViewWillEnter() {
    this.loadingProvider.present('cargando...');
    this.searchTerm = '';
    this.store = this.storeProvider.getCurrent();
    if (this.navParams.get('category')) {
      this.isEditing = true;
      this.categoryStore = this.navParams.get('category');
      if (this.categoryStore.promotions && this.categoryStore.promotions.name) {
        this.hideProm = false;
      }
      let catId;
      this.categoryStore.id ?
        (catId = this.categoryStore.id) :
        (catId = this.categoryStore.categoryId);
      this.itemSubscription = this.itemProvider
        .findByCategory(catId)
        .subscribe(async (items) => {
          this.items = items;
          await this.loadResizedImgs();
          this.items.sort((a, b) => {
            if (a.name > b.name) {
              return 1;
            }
            if (a.name < b.name) {
              return -1;
            }
            return 0;
          });
          this.itemsFiltered = this.items;
          this.loadingProvider.dismiss();
          this.searchByWord();
        });
      if (
        this.categoryStore.promotions &&
        !this.categoryStore.promotions.name
      ) {
        this.categoryStore.promotions = {
          name: '',
          discount: '0',
          activated: false,
        };
      }
    } else {
      this.category = this.defaultCategory;
      this.category.storeId = this.store.id;
      this.loadingProvider.dismiss();
    }
    if (this.categoryStore.thumbnail && this.categoryStore.thumbnail.length > 1)
      this.imageToShow = this.categoryStore.thumbnail;
    this.subjectSubscription = this.storeProvider.storeSubject.subscribe(
      (res) => {
        let categories = this.storeProvider.getCategories();
        let exists = categories.filter((cat) => {
          return cat.id == this.categoryStore.id;
        });
        if (exists.length == 0) {
          Swal({
            title: 'Categoría eliminada',
            text: CATEGORY_DELETED,
            type: 'info',
            showConfirmButton: true,
            onClose: () => {
              this.nav.pop();
            },
          });
        }
      }
    );
    this.events.subscribe('saveCategoryDetail', () => {
      this.submit();
    });
  }
  subscribeToPending() {
    this.pendingSubscription = this.storeProvider.storeSubject.subscribe(
      (st) => {
        for (let cat of st.categoryStore) {
          if (cat.id == this.categoryStore.id) {
            cat.pendingItems ?
              (this.categoryStore.pendingItems = cat.pendingItems) :
              (this.categoryStore.pendingItems = 0);
          }
        }
      }
    );
  }
  ionViewDidEnter() {
    this.subscribeToPending();
  }
  submit() {
    this.loading = this.loadingCtrl.create({
      content: 'guardando cambios ...',
    });
    this.loading.present();
    try {
      this.validate();
    } catch (error) {
      this.loading.dismiss();
      Swal({
        type: 'info',
        title: 'Error',
        html: error +
          '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsAccept" type="button" role="button"" class="customSwalBtnRed">' +
          'Aceptar' +
          '</button>',
        showCancelButton: false,
        showConfirmButton: false,
      });
      let btn3 = document.getElementById('btnGiveOptionsAccept');
      btn3.addEventListener('click', (e: Event) => {
        Swal.close();
      });
      return;
    }
    this.storeProvider.setCurrent(this.store);
    this.storeProvider.updateCategoryStore(this.categoryStore).then(() => {
      this.nav.pop();
    });
    this.loading.dismiss();
    this.showSuccessMsg('Categoría guardada con éxito');
    this.logProvider.addError({
      newStore: this.store,
      storeId: this.store.id,
      userMail: this.userProvider.getCurrentUser().email,
      timeStamp: new Date(),
      page: 'category-detail',
      time: this.generalProvider.getCalculatedTime().format('YYYY-MM-DD HH:mm'),
    });
  }
  // choose file for upload
  chooseFile() {
    document.getElementById('file').click();
  }
  showSuccessMsg(msg: string) {
    this.toastProvider.show(msg);
  }
  // upload thumb for category
  upload() {
    // Create a root reference
    let storageRef = firebase.storage().ref();
    // This currently only grabs category 0, TODO refactor it to grab them all
    for (let selectedFile of [
      (<HTMLInputElement>document.getElementById('file')).files[0],
    ]) {
      const filename = this.commonCodeProvider.cleanFileName(selectedFile.name);
      let path = '/images/' + new Date().getTime() + '-' + filename;
      let iRef = storageRef.child(path);
      iRef.put(selectedFile).then((snapshot) => {
        this.category.thumbnail = snapshot.downloadURL;
      });
    }
  }
  // add new item to this category
  addItem() {
    this.nav.push(ADMIN_PAGES.ITEM_DETAIL_PAGE, {
      category: this.categoryStore,
    });
  }
  // view item detail
  viewItem(item) {
    this.nav.push(ADMIN_PAGES.ITEM_DETAIL_PAGE, {
      item: item
    });
  }
  addPromotion() {
    this.hideProm = false;
    this.click = 1;
    this.categoryStore.promotions = {
      name: '',
      discount: '0',
      activated: false,
    };
  }
  removePromotion() {
    this.click = 0;
    this.categoryStore.promotions = {
      name: '',
      discount: '0',
      activated: false,
    };
    this.hideProm = true;
  }
  discountInput(input) {
    let porcentajes: RegExpExecArray = new RegExp(
      /[1-9][0-9]?(\.[0-9]{1,2})?/
    ).exec(input);
    if (!porcentajes) return '';
    let porcentaje: string =
      porcentajes.length > 0 &&
        Number(porcentajes[0]) <= 100 &&
        Number(porcentajes[0]) > 0 ?
        porcentajes[0] + '%' :
        '';
    if (porcentaje.includes('.00')) porcentaje = porcentaje.replace('.00', '');
    return porcentaje;
  }
  validate() {
    if (!this.categoryStore.name) throw ERROR_CATEGORY_NAME_UNDEFINED;
    if (!this.categoryStore.promotions) throw ERROR_PROMOTION_UNDEFINED;
    if (this.hasPromoType(this.categoryStore.promotions))
      throw ERROR_PROMOTION_TYPE_UNDEFINED;
    let regexNumber: RegExp = new RegExp(/^[1-9][0-9]?(\.[0-9]{1,2})?%$/);
    const promo = this.categoryStore.promotions;
    if (!this.hideProm) {
      if (promo.name.trim().length == 0)
        throw ERROR_PROMO_NAME_NOT_VALID + promo.name;
      if (!regexNumber.test(promo.discount + ''))
        throw ERROR_PROMO_DISCOUNT_NOT_VALID;
      //Pass all validations
      promo.name = promo.name.trim();
    }
  }
  presentPopover(myEvent, item) {
    let popover = this.popoverCtrl.create(ADMIN_PAGES.ITEM_POPOVER_PAGE, {
      item: item,
    });
    popover.present({
      ev: myEvent,
    });
  }
  hasPromoType(promotion) {
    return (
      promotion &&
      promotion.activated &&
      !promotion.market &&
      !promotion.table &&
      !promotion.takeAway
    );
  }
  searchByWord() {
    if (this.searchTerm.trim() == '') {
      this.itemsFiltered = this.items;
    } else {
      this.itemsFiltered = this.items.filter((item) => {
        return (
          item.name
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '') //Para buscar tildes
            .toLowerCase()
            .indexOf(this.searchTerm.toLowerCase().trim()) > -1
        );
      });
    }
  }
  onCancelSearch(e: any) {
    this.searchTerm = '';
    this.itemsFiltered = this.items;
  }
  triggerInput(e: any) {
    this.searchByWord();
  }
  async loadResizedImgs() {
    for (let i = 0; i < this.items.length; i++) {
      let item = this.items[i];
      if (item.thumbnail && item.thumbnail != DEFAULT_ITEM_THUMB) {
        if (this.storageProvider.get(Enums.Locals.IMAGES)) {
          this.assets = JSON.parse(this.storageProvider.get(Enums.Locals.IMAGES));
        }
        this.cache = this.assets.filter((it) => it.name == item.id && it.size == SIZE_IMG ? it : false)[0]
        if (this.cache) {
          item.resizedThumbnail = this.cache.url;
        } else {
          item.resizedThumbnail = await this.commonCodeProvider.getResizedImg(
            item.thumbnail,
            SIZE_IMG
          );
          if (item.resizedThumbnail) {
            this.assets.push({
              name: item.id,
              size: SIZE_IMG,
              url: item.resizedThumbnail
            });
            this.storageProvider.set(Enums.Locals.IMAGES, JSON.stringify(this.assets));
          }
        }
      }
      var img = new Image();
      img.src = item.resizedThumbnail;
    }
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