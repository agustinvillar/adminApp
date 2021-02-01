import { Component } from '@angular/core';
import { IonicPage, NavController, NavParams, ViewController, Events, ModalController } from 'ionic-angular';
import { ModalPage } from '../abstracts/modal';
import { AdminOrder } from '../../models/adminOrder';
import { StoreProvider } from '../../providers/store/store';
import { Store } from '../../models/store';
import { AdminOrderStatus, AdminOrderType } from '../../app/enums';
import { GeneralProvider } from '../../providers/API/general/general';
import { UserProvider } from '../../providers/user/user';
import { AdminOrdersProvider } from '../../providers/adminOrders/adminOrders';
import { LoadingProvider } from '../../providers/loading/loading';
import { AdminTableOrder } from '../../models/adminTableOrder';
import { TableMovementsProvider } from '../../providers/tableMovements/tableMovements';
import { Table } from '../../models/table';
import { CartItem } from '../../models/cart-item';
import { CommonCodeProvider } from '../../providers/common-code/common-code';
import { ModalAdministrateTablePage } from '../modal-administrate-table/modal-administrate-table';
import { ModalPayAdminOrderPage } from '../modal-pay-admin-order/modal-pay-admin-order';
import { MSG_NO_CONSUMPTION_WARNING } from '../../providers/errors';
import { ModalAddAdminCustomerPage } from '../modal-add-admin-customer/modal-add-admin-customer';
import { Subscription } from 'rxjs';

/**
 * Generated class for the ModalManualTablePage page.
 *
 * See https://ionicframework.com/docs/components/#navigation for more info on
 * Ionic pages and navigation.
 */

@Component({
  selector: 'page-modal-manual-table',
  templateUrl: 'modal-manual-table.html',
})
export class ModalManualTablePage extends ModalPage {
  adminTableOrder: AdminTableOrder;
  table: Table;
  store: Store;
  wasModified: boolean;
  itemList: Array<CartItem>;
  newList: Array<CartItem>;
  artisticCutleryTotal: number;
  cutleryTotal: number;
  discountTotal: number;
  subscription: Subscription;
  canLeave: boolean = false;
  addingItems:boolean = false;


  constructor(public navCtrl: NavController, public navParams: NavParams,
    public viewCtrl: ViewController, public events: Events, public storeProvider: StoreProvider,
    public userProvider: UserProvider, public generalProvider: GeneralProvider,
    public adminOrdersProvider: AdminOrdersProvider, public loadingProvider: LoadingProvider,
    public tableProvider: TableMovementsProvider, public adminOrderProvider: AdminOrdersProvider,
    public commonProvider: CommonCodeProvider, private modalCtrl: ModalController) {
    super(viewCtrl, events)
    this.loadingProvider.present('Cargando datos...');
    this.adminTableOrder = this.navParams.get('tableOrder');
    this.table = this.navParams.get('table');
    this.store = this.storeProvider.getCurrent();
    if (this.adminTableOrder) this.itemList = this.adminTableOrder.items;
    this.updateTotals();
    this.loadingProvider.dismiss();
    if (this.adminTableOrder) {
      this.subscription = this.adminOrderProvider.getAdminOrder(this.adminTableOrder).subscribe(res => {
        let aux: any = res;
        this.adminTableOrder = aux;
        this.updateTotals();
      });
    }
  }

  ionViewCanLeave() {
    if (this.wasModified && !this.canLeave && !this.addingItems) {
      this.commonProvider.showConfirmationSwal('Desea descartar el carrito?', () => {
        this.canLeave = true;
        this.dismiss();
      });
      return false;
    }
    return true;
  }


  administrateTable() {
    let modal = this.modalCtrl.create(ModalAdministrateTablePage, { tableFamily: this.adminTableOrder, manual: true }, { enableBackdropDismiss: true });
    modal.onDidDismiss(data => {

    });
    modal.present();
  }

  assignCustomer() {
    let modal = this.modalCtrl.create(ModalAddAdminCustomerPage, { adminOrder: this.adminTableOrder }, { enableBackdropDismiss: true });
    modal.onDidDismiss(res => {
      if (res && res.adminOrder) {
        this.adminTableOrder = res.adminOrder;
      }
    });
    modal.present();
  }

  isAddingItems(value){
    this.addingItems = value;
  }

  payTable() {
    this.commonProvider.calculateAdminOrderTotal(this.adminTableOrder, this.store);
    if (this.adminTableOrder.total && this.adminTableOrder.total > 0) {
      let modal = this.modalCtrl.create(ModalPayAdminOrderPage, { adminOrder: this.adminTableOrder });
      modal.onDidDismiss(res => {
      });
      modal.present();
    } else {
      this.commonProvider.showConfirmationSwal(MSG_NO_CONSUMPTION_WARNING, () => {
        this.closeTable();
      })
    }
  }

  closeTable() {
    this.loadingProvider.present('cerrando mesa...');
    this.adminOrdersProvider.createOrCloseTableOrder(this.adminTableOrder.tableNumberId, false, this.adminTableOrder).then(res => {
      this.loadingProvider.dismiss();
      this.dismiss();
    }).catch(err => {
      this.dismiss();
      this.loadingProvider.dismiss();
    });
  }


  itemListWasModified(modified) {
    this.wasModified = modified;
  }

  setNewList(data: {
    items: CartItem[],
    total: number
  }) {
    this.wasModified = false;
    this.newList = data.items;
    this.addToAdminOrder();
  }

  updateTotals() {
    if (this.adminTableOrder.artisticCutleryNumber) this.artisticCutleryTotal = this.store.artisticCutlery * this.adminTableOrder.artisticCutleryNumber;
    if (this.adminTableOrder.cutlery) this.cutleryTotal = this.store.culteryPrice * this.adminTableOrder.cutlery;
    this.commonProvider.calculateAdminOrderTotal(this.adminTableOrder, this.store);
    if (this.adminTableOrder.discounts) this.discountTotal = this.commonProvider.getDiscountTotal(this.adminTableOrder, this.adminTableOrder.subTotal);
  }

  addToAdminOrder() {
    this.loadingProvider.present('guardando orden...')
    this.adminTableOrder.items = this.newList;
    this.adminOrderProvider.updateOrder(this.adminTableOrder).then(res => {
      this.commonProvider.calculateAdminOrderTotal(this.adminTableOrder, this.store);
      if (this.adminTableOrder.discounts) this.discountTotal = this.commonProvider.getDiscountTotal(this.adminTableOrder, this.adminTableOrder.subTotal);
      this.loadingProvider.dismiss();
    })
  }

  dismiss() {
    if (this.subscription) this.subscription.unsubscribe();
    this.viewCtrl.dismiss();
  }

}
