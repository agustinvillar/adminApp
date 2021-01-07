import { Component, Input } from '@angular/core';
import { IonicPage, NavController, NavParams, ViewController, ModalController, Events } from 'ionic-angular';
import { CategoryStore } from '../../models/categoryStore';
import { StoreProvider } from '../../providers/store/store';
import { ItemProvider } from '../../providers/item/item';
import { ModalAddItemPage } from '../modal-add-item/modal-add-item';
import { ModalPage } from '../abstracts/modal';
import { TableOpening } from '../../models/tableOpening';
import { TableMovementsProvider } from '../../providers/tableMovements/tableMovements';
import { Subscription } from 'rxjs';
import { ERROR_CANT_ADD_ORDER } from '../../providers/errors';
import Swal from 'sweetalert2';
import { AdminOrder } from '../../models/adminOrder';
import { CartItem } from '../../models/cart-item';
import { CommonCodeProvider } from '../../providers/common-code/common-code';

/**
 * Generated class for the ModalAddAdminOrderPage page.
 *
 * See https://ionicframework.com/docs/components/#navigation for more info on
 * Ionic pages and navigation.
 */

@Component({
  selector: 'page-modal-add-order',
  templateUrl: 'modal-add-order.html',
})
export class ModalAddOrderPage extends ModalPage {
  tableOpeningFamilyRef: string;
  tableOpening: TableOpening;
  adminTableOrder: AdminOrder;
  categoryStore: Array<CategoryStore>;
  subscription: Subscription;
  itemList: Array<CartItem>;
  newList: Array<CartItem>;
  wasModified: boolean = false;
  canLeave:boolean = false;

  constructor(public viewCtrl: ViewController, public events: Events, public navCtrl: NavController, public navParams: NavParams,
    public storeProvider: StoreProvider, public itemProvider: ItemProvider,
    public modalCtrl: ModalController, public tableMovementsProvider: TableMovementsProvider,
    public commonProvider:CommonCodeProvider) {
    super(viewCtrl, events)
  }


  ionViewDidLoad() {
    this.tableOpening = this.navParams.get('tableOpening');
    this.tableOpeningFamilyRef = this.navParams.get('tableOpeningFamilyRef');
    this.adminTableOrder = this.navParams.get('adminTableOrder');
    if (this.tableOpening) {
      this.itemList = null;
      this.subscription = this.tableMovementsProvider.getFamilyByIdSubscription(this.tableOpeningFamilyRef).subscribe(res => {
        this.tableOpening = this.tableMovementsProvider.getTableOpeningFromFamily(res, this.tableOpening.userId);
        if (this.tableMovementsProvider.orderCantBeAdded(this.tableOpening)) {
          this.showErrorMessage(ERROR_CANT_ADD_ORDER);
          this.dismiss();
        }
      });
    } else if (this.adminTableOrder) {
      this.itemList = this.adminTableOrder.items && this.adminTableOrder.items.length > 0 ? this.adminTableOrder.items : null;
    } else return;
  }

  itemListWasModified(modified) {
    this.wasModified = modified;
  }

  setNewList(newList) {
    this.newList = newList;
  }

  ionViewCanLeave(){
    if(this.wasModified && !this.newList && !this.canLeave){
      this.commonProvider.showConfirmationSwal('Desea descartar el carrito?', ()=>{
        this.canLeave = true;
        this.dismiss();
      });
      return false;
    }
    return true;
  }

  ionViewDidLeave() {
    if (this.subscription) this.subscription.unsubscribe();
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

}
