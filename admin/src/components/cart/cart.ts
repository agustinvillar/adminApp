
import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CartItem } from '../../models/cart-item';
import { ModalController } from 'ionic-angular';
import { LoadingProvider } from '../../providers/loading/loading';
import { ModalSeeCategoriesPage } from '../../pages/modal-see-categories/modal-see-categories';
import { CommonCodeProvider } from '../../providers/common-code/common-code';
import Swal from 'sweetalert2';
import { StoreProvider } from '../../providers/store/store';

@Component({
  selector: 'cart',
  templateUrl: 'cart.html',
})
export class CartComponent {
  @Input() itemList: Array<CartItem> = [];
  @Input() tryAgain: boolean = false;
  newItemList: Array<any> = new Array<CartItem>();
  total: number = 0;
  canConfirm: boolean;

  @Output() cartData = new EventEmitter<{
    items: CartItem[],
    total: number
  }>();
  @Output() wasModified = new EventEmitter<boolean>();
  @Output() isAddingItems = new EventEmitter<boolean>();

  constructor(
    private loadingProvider: LoadingProvider, private commonProvider: CommonCodeProvider,
    private modalCtrl: ModalController, public storeProvider: StoreProvider,
  ) {
    this.loadingProvider.present("cargando...");
  }


  sortList() {
    this.newItemList.sort(function (a, b) {
      if (a.isPaid && !b.isPaid) { return 1 }
      if (!a.isPaid && b.isPaid) { return -1 }
      return 0;
    });
  }


  ngOnChanges() {
    if (this.itemList) {
      this.newItemList = this.commonProvider.cloneArray(this.itemList);
      this.sortList();
      this.calculateTotal();
    }
    if (this.tryAgain) {
      this.canConfirm = true;
    }
    this.loadingProvider.dismiss();
  }

  seeCategoriesModal() {
    this.isAddingItems.emit(true);
    let modal = this.modalCtrl.create(ModalSeeCategoriesPage);
    modal.onDidDismiss((data) => {
      if (data && data.cartItem) {
        data.cartItem.total = data.cartItem.subTotal * data.cartItem.quantity
        this.evaluateIfExists(data.cartItem);
        this.canConfirm = true;
        this.wasModified.emit(true);
        this.calculateTotal();
      }
      this.isAddingItems.emit(false);
    });
    modal.present();
  }

  evaluateIfExists(newItem) {
    let findIfExists = this.newItemList.find(it => {
      return it.isPaid == newItem.isPaid && this.commonProvider.isSameItemAndVariations(it, newItem);
    });
    if (findIfExists && !findIfExists.isPaid) {
      findIfExists.quantity++;
      findIfExists.total = findIfExists.subTotal * findIfExists.quantity;
      if (!findIfExists.offset) findIfExists.offset = 0;
      findIfExists.offset++;
      findIfExists.wasModified = true;
    } else {
      this.newItemList.push(newItem);
      this.sortList();
      newItem.isNew = true;
    }
  }

  async substractQuantity(i) {
    let itemToModify = this.newItemList[i];
    if (itemToModify.quantity == 1) {
      if (!(await this.showDeleteItemConfirm())) return;
      this.newItemList.splice(i, 1);
    } else {
      if (!itemToModify.offset) itemToModify.offset = 0;
      itemToModify.offset--;
      itemToModify.quantity--;
      itemToModify.total = itemToModify.subTotal * itemToModify.quantity
      itemToModify.wasModified = true;
    }
    this.calculateTotal();
    this.canConfirm = true;
    this.wasModified.emit(true);
  }

  addQuantity(i) {
    let itemToModify = this.newItemList[i];
    itemToModify.quantity++;
    itemToModify.total = itemToModify.subTotal * itemToModify.quantity;
    if (!itemToModify.offset) itemToModify.offset = 0;
    itemToModify.offset++;
    itemToModify.wasModified = true;
    this.calculateTotal();
    this.canConfirm = true;
    this.wasModified.emit(true);
  }

  confirmOrder() {
    let store = this.storeProvider.getCurrent();
    this.canConfirm = false;
    this.newItemList.forEach(item => {
      item.wasModified = false;
      item.offset = 0;
      item.isNew = false;
      item.storeId = store.id;
    })
    this.cartData.emit({
      items: this.newItemList,
      total: this.total
    });
  }

  calculateTotal() {
    this.total = 0;
    this.newItemList.forEach((item: CartItem) => {
      this.total += item.total;
    });
  }

  async showDeleteItemConfirm() {
    const swal = await Swal({
      type: 'question',
      title: '¿Desea quitar el producto?',
      showCancelButton: true,
      cancelButtonText: 'Cancelar',
      confirmButtonText: 'Quitar'
    });
    return swal.value;
  }

}
