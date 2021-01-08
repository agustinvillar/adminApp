import { Component } from '@angular/core';
import { IonicPage, NavController, NavParams, ViewController, Events } from 'ionic-angular';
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


  constructor(public navCtrl: NavController, public navParams: NavParams,
    public viewCtrl: ViewController, public events: Events, public storeProvider: StoreProvider,
    public userProvider: UserProvider, public generalProvider: GeneralProvider,
    public adminOrdersProvider: AdminOrdersProvider, public loadingProvider: LoadingProvider,
    public tableProvider: TableMovementsProvider, public adminOrderProvider: AdminOrdersProvider,
    public commonProvider: CommonCodeProvider) {
    super(viewCtrl, events)
    this.loadingProvider.present('Cargando datos...');
    this.adminTableOrder = this.navParams.get('tableOrder');
    if (this.adminTableOrder) this.itemList = this.adminTableOrder.items;
    this.table = this.navParams.get('table');
    this.store = this.storeProvider.getCurrent();
    if (this.adminTableOrder.artisticCutleryNumber) this.artisticCutleryTotal = this.store.artisticCutlery * this.adminTableOrder.artisticCutleryNumber;
    if (this.adminTableOrder.cutlery) this.cutleryTotal = this.store.culteryPrice * this.adminTableOrder.cutlery;
    this.commonProvider.calculateAdminOrderTotal(this.adminTableOrder, this.store);
    if (this.adminTableOrder.discounts) this.discountTotal = this.commonProvider.getDiscountTotal(this.adminTableOrder, this.adminTableOrder.subTotal);
    this.loadingProvider.dismiss();
  }


  administrateTable() {

  }

  assignWaiter() {

  }

  printTable() {

  }

  itemListWasModified(modified) {
    this.wasModified = modified;
  }

  setNewList(newList) {
    this.newList = newList;
    this.addToAdminOrder();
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
    this.viewCtrl.dismiss();
  }

}
