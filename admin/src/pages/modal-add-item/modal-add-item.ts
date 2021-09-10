import { Component } from '@angular/core';
import { NavParams, ViewController, Events, IonicPage } from 'ionic-angular';
import { ItemVariable } from '../../models/itemVariable';
import { Store } from '../../models/store';
import { Item } from '../../models/item';
import { CommonCodeProvider } from '../../providers/common-code/common-code';
import { StoreProvider } from '../../providers/store/store';
import { ModalPage } from '../abstracts/modal';
import { GeneralProvider } from '../../providers/API/general/general';
import {
  ERROR_CANT_ADD_ORDER,
  ERROR_CART_ADD_ITEM_STORE,
} from '../../providers/errors';
import { LoadingProvider } from '../../providers/loading/loading';
import { CartItem } from '../../models/cart-item';

@IonicPage()
@Component({
  selector: 'page-modal-add-item',
  templateUrl: 'modal-add-item.html',
})
export class ModalAddItemPage extends ModalPage {
  item: Item;
  cartItem: CartItem;
  itemOptions: Array<ItemVariable> = [];
  store: Store;
  hasActiveOptions: boolean;
  quantity: number = 1;
  optionsToSave: Array<any>;
  priceTotal: number;
  manual: boolean;
  comment: string;


  constructor(
    public viewCtrl: ViewController, public events: Events, private navParams: NavParams,
    private commonCodeProvider: CommonCodeProvider, private storeProvider: StoreProvider,
    public generalProvider: GeneralProvider, public loadingProvider: LoadingProvider,
  ) {
    super(viewCtrl, events);
  }

  async ionViewDidLoad() {
    this.manual = this.navParams.get("manual");
    this.item = this.navParams.get('item');
    this.itemOptions = this.commonCodeProvider.cloneArray(this.item.options);
    this.store = this.storeProvider.getCurrent();
    this.loadActiveOptionsAndQty();
    this.priceTotal = this.item.price;
    this.updatePriceTotal();
  }


  loadActiveOptionsAndQty() {
    for (let opt of this.itemOptions) {
      if (opt.active || opt.active == undefined) {
        this.hasActiveOptions = true;
      }
      if (opt.selectMultiple) {
        let max = this.optionQuantityToSelect(opt);
        opt.maxNumQty = max == 0 ? opt.options.length : max;
        opt.selectedSoFar = 0;
        for (let op of opt.options) {
          op.qty = 0;
        }
      }
    }
  }

  optionQuantityToSelect(option) {
    let num = 0;
    if (option.fixedQty) num = option.fixedQty;
    if (option.selectMaxQty && option.selectMaxQty != '')
      num = option.selectMaxQty;
    return num;
  }

  addOption(opt, option) {
    if (
      option.selectedSoFar < option.maxNumQty &&
      (option.allowsRepetition || opt.qty < 1)
    ) {
      opt.qty++;
      option.selectedSoFar++;
    }
    this.updatePriceTotal();
  }

  removeOption(opt, option) {
    if (opt.qty > 0) {
      opt.qty--;
      option.selectedSoFar--;
    }
    this.updatePriceTotal();
  }

  addRemoveToList(opt, option) {
    if (opt.checked) {
      this.addOption(opt, option);
    } else {
      this.removeOption(opt, option);
    }
  }

  addQuantity() {
    if (this.quantity <= 100) {
      this.quantity++;
      this.updatePriceTotal();
    }
  }

  substractQuantity() {
    if (this.quantity > 1) {
      this.quantity--;
      this.updatePriceTotal();
    }
  }

  updateOptions() {
    let option;
    this.optionsToSave = [];
    if (this.itemOptions) {
      for (let i = 0; i < this.itemOptions.length; i++) {
        option = this.itemOptions[i];
        this.checkOptionsRestrictions(option);
        this.addSelections(option);
      }
    }
  }

  addSelections(options) {
    if (options.selectedUnique) {
      this.optionsToSave.push({
        name: options.selectedUnique.name,
        price: Number(options.selectedUnique.price),
        softId: options.selectedUnique.softId || '',
        qty: 1,
      });
    } else {
      options.options.forEach((option) => {
        if (option.qty > 0) {
          this.optionsToSave.push({
            name: option.name,
            price: Number(option.price),
            softId: option.softId || '',
            qty: option.qty,
          });
        }
      });
    }
  }

  checkOptionsRestrictions(option: ItemVariable) {
    let num;
    let itemStr;
    num = option.selectMultiple
      ? option.fixedQty
        ? option.fixedQty
        : option.selectMinQty
        ? option.selectMinQty
        : 1
      : 1;
    itemStr = num > 1 ? 'items' : 'ítem';
    let aux;
    if (
      (option.active == undefined || option.active) &&
      !option.selectedUnique
    ) {
      let qty = this.countSelected(option.options);
      if (!option.optionalSelect) {
        if (qty < num) {
          throw (
            `Debes seleccionar al menos ${num} ${itemStr} de '` +
            option.title +
            `'`
          );
        }
        aux = option.selectMinQty;
        if (option.selectMinQty && aux != '' && qty < option.selectMinQty) {
          throw (
            'Debes seleccionar al menos ' +
            option.selectMinQty +
            " ítem/s de '" +
            option.title +
            "'"
          );
        }
        aux = option.fixedQty;
        if (option.fixedQty && aux != '' && qty < option.fixedQty) {
          throw (
            'Debes seleccionar ' +
            option.fixedQty +
            " ítem/s de '" +
            option.title +
            "'"
          );
        }
      }
      aux = option.selectMaxQty;
      if (option.selectMaxQty && aux != '' && qty > option.selectMaxQty) {
        throw (
          'No puede seleccionar más de ' +
          option.selectMaxQty +
          "' ítem/s de '" +
          option.title +
          "'"
        );
      }
    }
  }
  async updatePriceTotal() {
    if (!this.manual) await this.applyDiscounts();
    this.priceTotal = this.item.price;
    this.priceTotal = Number(this.priceTotal);

    this.itemOptions.forEach(options => {
      if (options.selectMultiple) {
        options.options.forEach((option) => {
          if (options.allowsRepetition) {
            if (option.qty > 0 && Number(option.price) > 0) {
              this.priceTotal += Number(option.price) * option.qty;
            }
          } else {
            if (option.checked) {
              this.priceTotal += Number(option.price);
            }
          }
        });
      } else if (options.selectedUnique) {
        this.priceTotal += Number(options.selectedUnique.price);
      }
    });
    this.priceTotal *= Number(this.quantity);
  }

  async applyDiscounts() {
    let categories = null;
    let itemCategory = null;
    if (await this.storeProvider.getRestoMenusOnce()) {
      let aux: any = await this.storeProvider.getPreLoadedMenusOnce();
      if (aux && aux.menu[0]) {
        categories = aux.menu[0].categories;
      }
      if (categories) {
        for (let i = 0; i < categories.length; i++) {
          const cat = categories[i];
          for (let n = 0; n < cat.items.length; n++) {
            const item = cat.items[n];
            if (item.id == this.item.id) {
              itemCategory = cat;
            }
          }
        }
      }
    }
    let categoryStore = this.store.categoryStore.find(cs => cs.id == this.item.categoryId);
    if (this.item.promotions && this.item.promotions.activated && this.item.promotions.table)
      this.priceTotal = Number((this.item.price - ((Number(this.item.promotions.discount.replace('%', '')) * this.item.price) / 100)).toFixed(2));
    else if (itemCategory && itemCategory.promotions && itemCategory.promotions.activated && itemCategory.promotions.table)
      this.priceTotal = Number((this.item.price - ((Number(itemCategory.promotions.discount.replace('%', '')) * this.item.price) / 100)).toFixed(2));
    else if (categoryStore.promotions && categoryStore.promotions.activated && categoryStore.promotions.table)
      this.priceTotal = Number((this.item.price - ((Number(categoryStore.promotions.discount.replace('%', '')) * this.item.price) / 100)).toFixed(2));
    else if (this.store.generalPromotion && this.store.generalPromotion.activated && this.store.generalPromotion.table)
      this.priceTotal = Number((this.item.price - ((Number(this.store.generalPromotion.discount.replace('%', '')) * this.item.price) / 100)).toFixed(2));
  }

  getPromotionsForItemCategory(categoryId) {
    return this.store.categoryStore.find((c) => c.id == categoryId);
  }

  countSelected(options) {
    let num = 0;
    for (let opt of options) {
      num += opt.qty ? opt.qty : 0;
    }
    return num;
  }

  dismiss() {
    this.viewCtrl.dismiss();
  }

  async addItem() {
    try {
      this.loadingProvider.present('cargando...');
      this.updateOptions();
      await this.updatePriceTotal();
      await this.createCartItem();
      this.viewCtrl.dismiss({ cartItem: this.cartItem })
      this.loadingProvider.dismiss();
    } catch (err) {
      this.commonCodeProvider.showErrorMsg(err);
      this.loadingProvider.dismiss();
    }
  }

  async createCartItem() {
    let categories = null;
    let itemCategory = null;
    let menu: any = await this.storeProvider.getRestoMenusOnce();
    let restoMenu = menu;
    if (restoMenu) {
      let aux: any = await this.storeProvider.getPreLoadedMenusOnce();
      if (aux && aux.menu[0]) {
        categories = aux.menu[0].categories;
      }
      if (categories) {
        for (let i = 0; i < categories.length; i++) {
          const cat = categories[i];
          for (let n = 0; n < cat.items.length; n++) {
            const item = cat.items[n];
            if (item.id == this.item.id) {
              itemCategory = cat;
            }
          }
        }
      }
    }
    this.optionsToSave = (this.optionsToSave && this.optionsToSave.length) ? this.optionsToSave : null;
    if (this.optionsToSave) {
      this.optionsToSave = this.optionsToSave.sort((op1, op2) => {
        if (op1.name < op2.name) { return -1 }
        if (op1.name > op2.name) { return 1 }
        return 0;
      })
    }
    let subtotal;
    let itemPriceWithDiscount = this.item.price;
    subtotal = this.item.price;
    let categoryStore = this.store.categoryStore.find(cs => cs.id == this.item.categoryId);
    if (this.item.promotions && this.item.promotions.activated && this.item.promotions.table)
      subtotal = Number((this.item.price - ((Number(this.item.promotions.discount.replace('%', '')) * this.item.price) / 100)).toFixed(2));
    else if (itemCategory && itemCategory.promotions && itemCategory.promotions.activated && itemCategory.promotions.table)
      subtotal = Number((this.item.price - ((Number(itemCategory.promotions.discount.replace('%', '')) * this.item.price) / 100)).toFixed(2));
    else if (categoryStore.promotions && categoryStore.promotions.activated && categoryStore.promotions.table)
      subtotal = Number((this.item.price - ((Number(categoryStore.promotions.discount.replace('%', '')) * this.item.price) / 100)).toFixed(2));
    else if (this.store.generalPromotion && this.store.generalPromotion.activated && this.store.generalPromotion.table)
      subtotal = Number((this.item.price - ((Number(this.store.generalPromotion.discount.replace('%', '')) * this.item.price) / 100)).toFixed(2));
   let price = this.item.price;
   let priceTA = this.item.priceTA;
   itemPriceWithDiscount = subtotal;   
    if (this.optionsToSave && this.optionsToSave.length) {
      this.optionsToSave.forEach((opt) => {
        subtotal += Number(opt.price) * Number(opt.qty);
      });
    }

    this.cartItem = {
      id: this.item.id,
      name: this.item.name,
      softId: this.item.softId || '',
      priceWithDiscount: itemPriceWithDiscount,
      price: price,
      priceTA: priceTA,
      priceWithDiscountTA: this.item.priceTA,
      priceWithDiscountMarket: this.item.priceTA,
      itemIsTA: false,
      quantity: this.quantity,
      thumbnail: this.item.thumbnail,
      options: this.optionsToSave,
      subTotal: subtotal,
      storeId: this.item.storeId,
      categoryId: this.item.categoryId,
      promotions: this.item.promotions,
      total: subtotal,
      comment: this.comment
    };
  }

  isSame(x, y) {
    return x == y || JSON.stringify(x) == JSON.stringify(y);
  }
}
