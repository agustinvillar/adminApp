import { CategoriesPage } from './../categories/categories';
import { Component } from '@angular/core';
import { NavController, NavParams, ActionSheetController, Events, PopoverController } from 'ionic-angular';
import { ItemDetailPage } from "../item-detail/item-detail";
import * as firebase from 'firebase';
import { ItemProvider } from "../../providers/item/item";
import { Category } from "../../models/category";
import { CategoryStore } from "../../models/categoryStore";
import { StoreProvider } from "../../providers/store/store";
import { DEFAULT_ITEM_THUMB } from "../../providers/constants";
import { FormBuilder } from '@angular/forms';
import { Promotion } from '../../models/promotion';
import { Store } from '../../models/store';
import Swal from 'sweetalert2';
import { UserProvider } from '../../providers/user/user';
import { Subscription } from 'rxjs';
import { ItemPopOverPage } from '../item-pop-over/item-pop-over';
import { LogProvider } from '../../providers/log/log';
import moment from 'moment';
import { Promotions } from '../../models/promotions';

@Component({
  selector: 'page-category-detail',
  templateUrl: 'category-detail.html',
})
export class CategoryDetailPage {
  items: any;
  store: Store;
  category: Category;
  categoryForm: any;
  click = 0;
  isEditing = false;
  promotionForm = [];
  defaultCategory: Category = {
    storeId: '',
    name: '',
    thumbnail: DEFAULT_ITEM_THUMB,
    itemCount: 0,
    promotions: {
      name: '',
      discount: '0',
      activated: false
    }
  };
  categoryStore: CategoryStore;
  allBadges: any;
  pinMenu: boolean;
  hideProm: boolean = true;
  subjectSubscription: Subscription;


  constructor(public nav: NavController, public navParams: NavParams, public actionSheetCtrl: ActionSheetController,
    public itemProvider: ItemProvider,
    public storeProvider: StoreProvider, public events: Events,
    public userProvider: UserProvider, public popoverCtrl: PopoverController, public logProvider:LogProvider) {
      this.events.subscribe('badges', (allbadges)=>{
        this.allBadges = allbadges;
      });
      this.pinMenu = this.userProvider.getPinUnPin();
    this.events.subscribe("pinUnPin", value => {
      this.pinMenu = value;
    });
    this.store = this.storeProvider.getCurrent();
    if (navParams.get('category')) {
      this.isEditing = true;
      this.categoryStore = navParams.get('category');
      if(this.categoryStore.promotions && this.categoryStore.promotions.name){
        this.hideProm = false;
      }
      let catId;

      this.categoryStore.id?catId = this.categoryStore.id:catId = this.categoryStore.categoryId;
      itemProvider.findByCategory(catId, this.store.id).subscribe(items => {
        this.items = items;
      });
      if (this.categoryStore && !this.categoryStore.promotions) {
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

    this.subjectSubscription = this.storeProvider.storeSubject.subscribe(res => {
      let categories = storeProvider.getCategories();
      let exists = categories.filter(cat =>{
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
  }

  // handle form submit
  submit() {
    try {
      this.validate();
    } catch (error) {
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
    this.storeProvider.updateCategoryStore(this.store.id, this.categoryStore).then(() => {
      this.calculatePriceIfDiscount();
      this.nav.push(CategoriesPage);
    });
    this.logProvider.addError({
      newStore:this.store,
      storeId:this.store.id,
      userMail:this.userProvider.getCurrentUser().email,
      timeStamp:new Date(),
      page:'category-detail',
      time:moment().format('YYYY-MM-DD HH:mm'),
    });
  }

  // choose file for upload
  chooseFile() {
    document.getElementById('file').click();
  }

  // upload thumb for category
  upload() {
    // Create a root reference
    let storageRef = firebase.storage().ref();

    // This currently only grabs category 0, TODO refactor it to grab them all
    for (let selectedFile of [(<HTMLInputElement>document.getElementById('file')).files[0]]) {
      let path = '/images/' + new Date().getTime() + '-' + selectedFile.name;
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

  ionViewWillLeave() {
    this.subjectSubscription.unsubscribe();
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
      }
      else {
        item.priceWithDiscount = item.price;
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
        throw `Nombre de promoción no es correcta: ${promo.name}`;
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
}
