import { Component } from '@angular/core';
import { NavController, NavParams, ActionSheetController, Events, PopoverController, LoadingController } from 'ionic-angular';
import { ItemDetailPage } from "../item-detail/item-detail";
import * as firebase from 'firebase';
import { ItemProvider } from "../../providers/item/item";
import { Category } from "../../models/category";
import { CategoryStore } from "../../models/categoryStore";
import { StoreProvider } from "../../providers/store/store";
import { DEFAULT_ITEM_THUMB } from "../../providers/constants";
import { Store } from '../../models/store';
import Swal from 'sweetalert2';
import { UserProvider } from '../../providers/user/user';
import { Subscription } from 'rxjs';
import { ItemPopOverPage } from '../item-pop-over/item-pop-over';
import { LogProvider } from '../../providers/log/log';
import { GeneralProvider } from '../../providers/API/general/general';
import { ToastProvider } from '../../providers/toast/toast';
import { CommonCodeProvider } from '../../providers/common-code/common-code';
import { LoadingProvider } from '../../providers/loading/loading';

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
      discount: '0%'
    }

  }
  categoryStore: CategoryStore;
  hideProm: boolean = true;
  subjectSubscription: Subscription;
  imageToShow: string = DEFAULT_ITEM_THUMB;
  searchTerm: string;
  itemsFiltered: any;


  constructor(
    public nav: NavController, public navParams: NavParams, public actionSheetCtrl: ActionSheetController,
    public itemProvider: ItemProvider, public commonCodeProvider: CommonCodeProvider,
    public storeProvider: StoreProvider, public events: Events,
    public userProvider: UserProvider, public popoverCtrl: PopoverController, public logProvider: LogProvider,
    public generalProvider: GeneralProvider, private loadingCtrl: LoadingController, private toastProvider: ToastProvider,
    public loadingProvider:LoadingProvider
  ) {    
    this.loadingProvider.present('cargando...');
    this.searchTerm = "";
    this.store = this.storeProvider.getCurrent();
    if (navParams.get('category')) {
      this.isEditing = true;
      this.categoryStore = navParams.get('category');
      if(this.categoryStore.promotions && this.categoryStore.promotions.name){
        this.hideProm = false;
      }
      let catId;
      this.categoryStore.id ? catId = this.categoryStore.id : catId = this.categoryStore.categoryId;
      itemProvider.findByCategory(catId).subscribe(async items => {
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
      if (this.categoryStore.promotions && !this.categoryStore.promotions.name) {
        this.categoryStore.promotions = {
          name: '',
          discount: '0',
          activated: false
        }
      }
    } else {
      this.category = this.defaultCategory;
      this.category.storeId = this.store.id;
    }

    if (this.categoryStore.thumbnail && this.categoryStore.thumbnail.length > 1)
      this.imageToShow = this.categoryStore.thumbnail;

    this.subjectSubscription = this.storeProvider.storeSubject.subscribe(res => {
      let categories = storeProvider.getCategories();
      let exists = categories.filter(cat => {
        return cat.id == this.categoryStore.id;
      })
      if (exists.length == 0) {
        Swal({
          title: 'Categoría eliminada',
          text: 'Otro usuario ha borrado la categoría.',
          type: 'info',
          showConfirmButton: true,
          onClose: () => {
            this.nav.pop();
          }
        })
      }
    });

    this.events.subscribe('saveCategoryDetail', () => { this.submit(); });
  }

  ionViewWillLeave() {
    this.subjectSubscription.unsubscribe();
    if(this.pendingSubscription){
      this.pendingSubscription.unsubscribe();
    }
    this.events.unsubscribe('saveCategoryDetail');
  }

  subscribeToPending(){
    this.pendingSubscription = this.storeProvider.storeSubject.subscribe(st=>{
      for(let cat of st.categoryStore){
        if(cat.id == this.categoryStore.id){
          cat.pendingItems? this.categoryStore.pendingItems = cat.pendingItems:  this.categoryStore.pendingItems=0;
        }
      }
    })
  }

  ionViewDidEnter(){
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
    this.storeProvider.setCurrent(this.store);
    this.storeProvider.updateCategoryStore(this.categoryStore).then(() => {
      this.calculatePriceIfDiscount();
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
    for (let selectedFile of [(<HTMLInputElement>document.getElementById('file')).files[0]]) {
      const filename = this.commonCodeProvider.cleanFileName(selectedFile.name)
      let path = '/images/' + new Date().getTime() + '-' + filename;
      let iRef = storageRef.child(path);
      iRef.put(selectedFile).then((snapshot) => {
        this.category.thumbnail = snapshot.downloadURL;
      });
    }
  }

  // add new item to this category
  addItem() {
    this.nav.push(ItemDetailPage, { category: this.categoryStore });
  }

  // view item detail
  viewItem(item) {
    this.nav.push(ItemDetailPage, { item: item });
  }

  // show options
  showOptions(item) {
    let actionSheet = this.actionSheetCtrl.create({
      title: 'Acción',
      buttons: [
        {
          text: 'Eliminar',
          role: 'destructive',
          handler: () => {
            this.itemProvider.remove(item.id);
            this.categoryStore.itemCount--;
            if (this.categoryStore.itemCount == 0) {
              this.nav.pop();
            }
          }
        }, {
          text: 'Cancelar',
          role: 'cancel',
          handler: () => {
          }
        }
      ]
    });
    actionSheet.present();
  }

  addPromotion() {
    this.hideProm = false;
    this.click = 1;
    this.categoryStore.promotions = {
      name: '',
      discount: '0',
      activated: false
    };

  }
  removePromotion() {
    this.click = 0;
    this.categoryStore.promotions = {
      name: '',
      discount: '0',
      activated: false,
    }
    this.hideProm = true;
  }

  calculatePriceIfDiscount() {
    for (let item of this.items) {
      if (this.categoryStore.promotions && this.categoryStore.promotions.activated) {
        item.priceWithDiscount = (item.price - ((Number(this.categoryStore.promotions.discount.replace('%', '')) * item.price) / 100));
        item.priceWithDiscountTA = (item.priceTA - ((Number(this.categoryStore.promotions.discount.replace('%', '')) * item.priceTA) / 100));
      }
      else {
        item.priceWithDiscount = item.price;
        item.priceWithDiscountTA = item.priceTA;
      }
      this.itemProvider.updateWithoutTime(item.id, item);
    }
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
  validate() {
    if (!this.categoryStore.name)
      throw "Por favor, ingrese un nombre de categoría";

    let regexNumber: RegExp = new RegExp(/^[1-9][0-9]?(\.[0-9]{1,2})?%$/);
      const promo = this.categoryStore.promotions;
      if(!this.hideProm){
        if (promo.name.trim().length == 0)
        throw `Nombre de promoción incorrecto: ${promo.name}`;
      if (!regexNumber.test(promo.discount + ''))
        throw `Promoción tiene un descuento no valido.`;

      //Pass all validations
      promo.name = promo.name.trim();
      }
  }
  presentPopover(myEvent, item) {
    let popover = this.popoverCtrl.create(ItemPopOverPage, { item: item });
    popover.present({
      ev: myEvent,
    })
  }

  searchByWord() {
    if (this.searchTerm.trim() == '') {
      this.itemsFiltered = this.items
    } else {
      this.itemsFiltered = this.items.filter((item) => {
        return (item.name
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, "") //Para buscar tildes
          .toLowerCase()
          .indexOf(this.searchTerm.toLowerCase().trim())) > -1;
      });
    }
  }

  onCancelSearch(e: any) {
    this.searchTerm = "";
    this.itemsFiltered = this.items;
  }

  triggerInput(e: any) {
    this.searchByWord();
  }

  async loadResizedImgs() {
    for (let i = 0; i < this.items.length; i++) {
      let item = this.items[i];
      if (item.thumbnail && item.thumbnail != DEFAULT_ITEM_THUMB) {
        item.resizedThumbnail = await this.commonCodeProvider.getResizedImg(item.thumbnail, 200);        
      }
    }
  }
}
