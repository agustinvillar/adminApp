import { Component } from '@angular/core';
import { Events, NavController, NavParams, ViewController } from 'ionic-angular';
import { CartItem } from '../../models/cart-item';
import { CommonCodeProvider } from '../../providers/common-code/common-code';
import { WARNING_NO_SELECTED_ITEMS_TO_PAY } from '../../providers/errors';
import { ModalPage } from '../abstracts/modal';

/**
 * Generated class for the ModalSelectItemsToPayPage page.
 *
 * See https://ionicframework.com/docs/components/#navigation for more info on
 * Ionic pages and navigation.
 */
@Component({
  selector: 'page-modal-select-items-to-pay',
  templateUrl: 'modal-select-items-to-pay.html',
})
export class ModalSelectItemsToPayPage extends ModalPage {
  newItemList: Array<CartItem> = [];
  itemList: Array<CartItem>;
  canLeave: boolean = false;
  constructor(public navCtrl: NavController, public navParams: NavParams,
    public viewCtrl: ViewController, public events: Events,
    private commonProvider: CommonCodeProvider) {
    super(viewCtrl, events)
  }

  ionViewDidLoad() {
    this.itemList = this.commonProvider.cloneArray(this.navParams.get('itemList'));
    let itemsToPay = this.navParams.get('itemsToPay');
    if (itemsToPay) this.newItemList = itemsToPay;
  }

  ionViewCanLeave() {
    if (!this.canLeave) {
      if (this.newItemList.length == 0) {
        this.commonProvider.showConfirmationSwal(WARNING_NO_SELECTED_ITEMS_TO_PAY, () => {
          this.canLeave = true;
          this.viewCtrl.dismiss();
        })
        return false;
      }
    }
    return true;
  }


  transferItem(item: CartItem, i, list1, list2, setPaid) {
    try {
      let newItem = this.commonProvider.cloneObject(item);
      newItem.quantity = 1;
      newItem.isPaid = setPaid;
      if (item.quantity > 1) {
        item.quantity--;
        item.total = item.subTotal * item.quantity;
      } else {
        list1.splice(i, 1);
      }
      let findIfExists = list2.find(it => {
        return it.isPaid == newItem.isPaid && this.commonProvider.isSameItemAndVariations(it, newItem);
      })
      newItem.total = newItem.subTotal * newItem.quantity;
      if (findIfExists) {
        findIfExists.quantity++;
        findIfExists.isPaid = setPaid;
        findIfExists.total = findIfExists.subTotal * findIfExists.quantity;
      } else list2.push(newItem);
    } catch (err) {
      this.commonProvider.showErrorMsg(err);
    }
  }

  confirmListOrder() {
    this.canLeave = false;
    this.dismiss();
  }

  transferItemFoward(item: CartItem, i) {
    this.transferItem(item, i, this.itemList, this.newItemList, true);
  }

  transferItemBack(item: CartItem, i) {
    this.transferItem(item, i, this.newItemList, this.itemList, false);
  }

  dismiss() {
    this.canLeave = false;
    this.viewCtrl.dismiss({ itemsToPay: this.newItemList, oldItemList: this.itemList });
  }

}
