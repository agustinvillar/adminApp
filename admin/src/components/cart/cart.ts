
import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CartItem } from '../../models/cart-item';
import { Item, ModalController } from 'ionic-angular';
import { AdminCustomer } from '../../models/adminCustomer';
import { LoadingProvider } from '../../providers/loading/loading';
import { ModalSeeCategoriesPage } from '../../pages/modal-see-categories/modal-see-categories';
import { CommonCodeProvider } from '../../providers/common-code/common-code';

@Component({
  selector: 'cart',
  templateUrl: 'cart.html',
})
export class CartComponent {
  @Input() itemList: Array<CartItem>;
  newItemList: Array<CartItem> = new Array<CartItem>();

  @Output() itemListToAdd = new EventEmitter<Array<CartItem>>();
  @Output() wasModified = new EventEmitter<boolean>();

  constructor(private loadingProvider: LoadingProvider, private commonProvider: CommonCodeProvider,
    private modalCtrl: ModalController) {
    this.loadingProvider.present("cargando...");
  }

  ngOnInit() {
    setTimeout(() => {
      if (!this.itemList) this.seeCategoriesModal();
      else this.newItemList = this.commonProvider.cloneArray(this.itemList);
      this.loadingProvider.dismiss();
    }, 500);
  }

  seeCategoriesModal() {
    this.wasModified.emit(false);
    let modal = this.modalCtrl.create(ModalSeeCategoriesPage);
    modal.onDidDismiss((data) => {
      if (data && data.cartItem) {
        this.wasModified.emit(true);
        data.cartItem.total = data.cartItem.subTotal * data.cartItem.quantity
        this.newItemList.push(data.cartItem);
      }
    });
    modal.present();
  }

  substractQuantity(i) {
    let itemToModify = this.newItemList[i];
    if (itemToModify.quantity == 1) {
      this.newItemList.splice(i, 1);
    } else {
      itemToModify.quantity--;
      itemToModify.total = itemToModify.subTotal * itemToModify.quantity
    }
    this.wasModified.emit(true);
  }

  addQuantity(i) {
    let itemToModify = this.newItemList[i];
    itemToModify.quantity++;
    itemToModify.total = itemToModify.subTotal * itemToModify.quantity
    this.wasModified.emit(true);
  }

  confirmOrder() {
    this.itemListToAdd.emit(this.newItemList);
  }

}
