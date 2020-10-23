import { Component } from '@angular/core';
import { IonicPage, NavController, NavParams, ViewController, Events } from 'ionic-angular';
import { ItemVariable } from '../../models/itemVariable';
import { Store } from '../../models/store';
import { Item } from '../../models/item';
import { CommonCodeProvider } from '../../providers/common-code/common-code';
import { StoreProvider } from '../../providers/store/store';
import { ModalPage } from '../abstracts/modal';
import Swal from 'sweetalert2';
import { ERROR_CART_ADD_ITEM_STORE, ERROR_CANT_ADD_ORDER } from '../../providers/errors';
import { OrderProvider } from '../../providers/order/order';
import { CartItem } from '../../models/cart-item';
import { ItemVariableDetail } from '../../models/itemVariableDetail';
import { orderType } from '../../app/enums';
import { TableOpening } from '../../models/tableOpening';
import { SettingProvider } from '../../providers/setting/setting';
import { GeneralProvider } from '../../providers/API/general/general';
import { LoadingProvider } from '../../providers/loading/loading';
import { Subscription } from 'rxjs';
import { TableMovementsProvider } from '../../providers/tableMovements/tableMovements';

/**
 * Generated class for the ModalAddItemPage page.
 *
 * See https://ionicframework.com/docs/components/#navigation for more info on
 * Ionic pages and navigation.
 */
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
  tableOpening: TableOpening;
  tableOpeningFamilyRef: string;
  subscription: Subscription;

  constructor(public viewCtrl: ViewController, public events: Events, private navCtrl: NavController, private navParams: NavParams,
    private commonCodeProvider: CommonCodeProvider, private storeProvider: StoreProvider, private orderProvider: OrderProvider,
    private settingsProvider: SettingProvider, public generalProvider: GeneralProvider, public loadingProvider: LoadingProvider,
    private tableMovementsProvider: TableMovementsProvider) {
    super(viewCtrl, events)
  }

  ionViewDidLoad() {
    this.item = this.navParams.get('item');
    this.itemOptions = this.commonCodeProvider.cloneArray(this.item.options)
    this.store = this.storeProvider.getCurrent();
    this.loadActiveOptionsAndQty();
    this.priceTotal = this.item.price;
    this.tableOpening = this.navParams.get('tableOpening');
    this.tableOpeningFamilyRef = this.navParams.get('tableOpeningFamilyRef');
    this.subscription = this.tableMovementsProvider.getFamilyByIdSubscription(this.tableOpeningFamilyRef).subscribe(res => {
      this.tableOpening = this.tableMovementsProvider.getTableOpeningFromFamily(res, this.tableOpening.userId);
      if (this.tableMovementsProvider.orderCantBeAdded(this.tableOpening)) {
        this.showErrorMessage(ERROR_CANT_ADD_ORDER);
        this.viewCtrl.dismiss({ cantAddItem: true });
      }
    });
    this.updatePriceTotal();
  }

  ionViewDidLeave() {
    if (this.subscription) this.subscription.unsubscribe();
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
    if (option.selectMaxQty && option.selectMaxQty != "") num = option.selectMaxQty;
    return num;
  }

  addOption(opt, option) {
    if (option.selectedSoFar < option.maxNumQty && (option.allowsRepetition || opt.qty < 1)) {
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
      options.options.forEach(option => {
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
    num = option.selectMultiple ? option.fixedQty ? option.fixedQty : option.selectMinQty ? option.selectMinQty : 1 : 1;
    itemStr = num > 1 ? 'items' : 'ítem';
    let aux;
    if ((option.active == undefined || option.active) && !option.selectedUnique) {
      let qty = this.countSelected(option.options);
      if (!option.optionalSelect) {
        if (qty < num) {
          throw (`Debes seleccionar al menos ${num} ${itemStr} de '` + option.title + `'`);
        }
        aux = option.selectMinQty;
        if (option.selectMinQty && aux != '' && qty < option.selectMinQty) {
          throw "Debes seleccionar al menos " + option.selectMinQty + " ítem/s de '" + option.title + "'";
        }
        aux = option.fixedQty;
        if (option.fixedQty && aux != '' && qty < option.fixedQty) {
          throw "Debes seleccionar " + option.fixedQty + " ítem/s de '" + option.title + "'";
        }
      }
      aux = option.selectMaxQty;
      if (option.selectMaxQty && aux != '' && qty > option.selectMaxQty) {
        throw "No puede seleccionar más de " + option.selectMaxQty + "' ítem/s de '" + option.title + "'";
      }
    }
  }
  updatePriceTotal() {
    this.priceTotal = this.item.price;
    if (this.item.promotions && this.item.promotions.activated) {
      this.priceTotal = this.item.priceWithDiscount;
    }
    else {
      let cat = this.store.categoryStore.find(c => c.id == this.item.categoryId);
      if (cat.promotions && cat.promotions.activated) {
        this.priceTotal = this.item.priceWithDiscount;
      }
    }
    this.priceTotal = Number(this.priceTotal);
    this.itemOptions.forEach(options => {
      if (options.selectMultiple) {
        options.options.forEach(option => {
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


  getPromotionsForItemCategory(categoryId) {
    return this.store.categoryStore.find(c => c.id == categoryId);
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
      this.updateOptions();
      this.updatePriceTotal();
      this.createCatItem();
      Swal({
        type: 'warning',
        title: '¡Atención!',
        html: '<div class="swalButtonContainer">'
          + '<h6>Desea agregar este item a la mesa?</h6>'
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
      btn.addEventListener("click", async (e: Event) => {
        this.loadingProvider.present('Agregando orden manual');
        if (!this.tableMovementsProvider.orderCantBeAdded(this.tableOpening)) {
          Swal.close();
          this.cartItem.total = this.cartItem.subTotal * this.cartItem.quantity;
          const orderNum = await this.settingsProvider.getOrderNumberAndIncrease();
          const increDate = await this.generalProvider.getServerIncrementalAndDate();
          this.orderProvider.add(this.cartItem, this.tableOpening.tableNumberToShow ? this.tableOpening.tableNumberToShow.toString() : this.tableOpening.tableNumber.toString(),
            this.tableOpeningFamilyRef, this.tableOpening.id, orderType.Mesa, null, null, null, null,
            this.tableOpening.userName, null, increDate.Number, increDate.Date, this.store.id,
            this.store.name, this.store.logoImage, orderNum, this.tableOpening.userId).then(res => {
              let items = [];
              items.push(this.cartItem);
              this.orderProvider.addOrderFamily(items, this.tableOpening.tableNumberToShow ? this.tableOpening.tableNumberToShow.toString() : this.tableOpening.tableNumber.toString(),
                this.tableOpeningFamilyRef, orderType.Mesa, this.tableOpening.userId, this.tableOpening.userName, this.store.id,
                this.store.name, increDate).then(res => {
                  this.loadingProvider.dismiss();
                  this.viewCtrl.dismiss({ addedItem: true });
                });
            });
        } else {
          this.showErrorMessage(ERROR_CANT_ADD_ORDER);
        }
      });
      let btn2 = document.getElementById("btnGiveOptionsCancel");
      btn2.addEventListener("click", (e: Event) => {
        Swal.close();
      });
    } catch (error) {
      let errorText = "";
      error == 'ErrorCart' ? errorText = ERROR_CART_ADD_ITEM_STORE : errorText = error;
      this.showErrorMessage(errorText);
      this.loadingProvider.dismiss();
    }

  }

  showErrorMessage(message: string) {
    Swal({
      type: 'info',
      title: 'Error',
      html: message +
        '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsAccept" type="button" role="button"" class="customSwalBtnRed">' + 'Aceptar' + '</button>',
      showCancelButton: false,
      showConfirmButton: false,
    });
    let btn3 = document.getElementById("btnGiveOptionsAccept");
    btn3.addEventListener("click", (e: Event) => {
      Swal.close();
    });
  }

  createCatItem() {
    if (!this.item.priceWithDiscount) {
      this.item.priceWithDiscount = this.item.price;
    }
    if (!this.item.priceWithDiscountTA) {
      this.item.priceWithDiscountTA = this.item.priceTA;
    }
    this.optionsToSave = (this.optionsToSave && this.optionsToSave.length) ? this.optionsToSave : null;

    let subtotal;

    subtotal = this.item.price;
    if (this.item.promotions && this.item.promotions.activated) {
      subtotal = this.item.priceWithDiscount;
    }
    else {
      if (this.store && this.store.categoryStore) {
        let cat = this.store.categoryStore.find(cate => cate.id == this.item.categoryId);
        if (cat.promotions && cat.promotions.activated) {
          subtotal = this.item.priceWithDiscount
        }
      }
    }
    if (this.optionsToSave && this.optionsToSave.length) {
      this.optionsToSave.forEach(opt => {
        subtotal += (Number(opt.price) * Number(opt.qty));
      });
    }
    let price = this.item.price;
    this.cartItem = {
      id: this.item.id,
      name: this.item.name,
      softId: this.item.softId || '',
      priceWithDiscount: this.item.priceWithDiscount ? this.item.priceWithDiscount : null,
      price: price,
      priceTA: null,
      itemIsTA: false,
      quantity: this.quantity,
      thumbnail: this.item.thumbnail,
      options: this.optionsToSave,
      subTotal: subtotal,
      storeId: this.item.storeId,
      categoryId: this.item.categoryId,
      promotions: this.item.promotions,
      total: subtotal,
    }
  }

  isSame(x, y) {
    return x == y || JSON.stringify(x) == JSON.stringify(y);
  }

}
