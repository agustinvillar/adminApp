
import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CartItem } from '../../models/cart-item';
import { ModalController } from 'ionic-angular';
import { LoadingProvider } from '../../providers/loading/loading';
import { ModalSeeCategoriesPage } from '../../pages/modal-see-categories/modal-see-categories';
import { CommonCodeProvider } from '../../providers/common-code/common-code';
import Swal from 'sweetalert2';
import { StoreProvider } from '../../providers/store/store';
import { ItemProvider } from '../../providers/item/item';
import { ADMIN_PAGES } from '../../providers/pages';

@Component({
  selector: 'cart',
  templateUrl: 'cart.html',
})
export class CartComponent {
  @Input() itemList: Array<CartItem> = [];
  @Input() tryAgain: boolean = false;
  @Input() manual: boolean = false;
  @Input() comment: string;
  newItemList: Array<any> = new Array<CartItem>();
  newComment;
  total: number = 0;
  canConfirm: boolean;
  /* comment: string; */

  @Output() cartData = new EventEmitter<{
    items: CartItem[],
    total: number,
    comment: string
  }>();
  @Output() wasModified = new EventEmitter<boolean>();
  @Output() isAddingItems = new EventEmitter<boolean>();

  constructor(
    private loadingProvider: LoadingProvider, private commonProvider: CommonCodeProvider,
    private modalCtrl: ModalController, public storeProvider: StoreProvider,
    private itemProvider:ItemProvider
  ) {
    this.loadingProvider.present("cargando...");
  }

  ngOnChanges() {

    if(this.newComment == undefined){
      this.newComment == '';
    }else{
      this.newComment == localStorage.getItem("CommentTable");
    }

    localStorage.clear();

    if (this.itemList) {
      this.newItemList = this.commonProvider.cloneArray(this.itemList);
      this.calculateTotal();
    }
    if (this.tryAgain) {
      this.canConfirm = true;
    }
    this.loadingProvider.dismiss();
  }

  seeCategoriesModal() {
    this.isAddingItems.emit(true);
    let modal = this.modalCtrl.create(ADMIN_PAGES.MODAL_SEE_CATEGORIES_PAGE, {manual:this.manual});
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
      return this.itemProvider.isSameItemAndVariations(it, newItem);
    });
    if (findIfExists) {
      findIfExists.quantity++;
      findIfExists.total = findIfExists.subTotal * findIfExists.quantity;
      if (!findIfExists.offset) findIfExists.offset = 0;
      findIfExists.offset++;
      findIfExists.wasModified = true;
    } else {
      this.newItemList.push(newItem);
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
      total: this.total,
      comment: this.newComment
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

  textareachange(){
    this.canConfirm = true;
  }

}
