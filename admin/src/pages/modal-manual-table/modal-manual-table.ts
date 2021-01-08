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


  constructor(public navCtrl: NavController, public navParams: NavParams,
    public viewCtrl: ViewController, public events: Events, public storeProvider: StoreProvider,
    public userProvider: UserProvider, public generalProvider: GeneralProvider,
    public adminOrdersProvider: AdminOrdersProvider, public loadingProvider: LoadingProvider,
    public tableProvider: TableMovementsProvider, public adminOrderProvider: AdminOrdersProvider) {
    super(viewCtrl, events)
    this.loadingProvider.present('Cargando datos...');
    this.adminTableOrder = this.navParams.get('tableOrder');
    if (this.adminTableOrder) this.itemList = this.adminTableOrder.items;
    this.table = this.navParams.get('table');
    this.store = this.storeProvider.getCurrent();
    if (!this.adminTableOrder && this.table) {
      this.adminTableOrder = {
        storeId: this.store.id,
        storeName: this.store.name,
        closed: false,
        status: AdminOrderStatus.OPEN,
        type: AdminOrderType.TABLE,
        openedAt: this.generalProvider.getCalculatedTime().format('YYYY-MM-DD HH:mm'),
        orderNumber: Date.now() + '',
        notes: "",
        adminCustomer: null,
        adminUser: this.userProvider.getCurrentUser(),
        timeOfLastStatusChanged: this.generalProvider.getCalculatedTime().format('YYYY-MM-DD HH:mm'),
        items: [],
        tableNumberId: this.table.numberId,
        tableNumberToShow: this.table.numberToShow
      }
    }
    this.loadingProvider.dismiss();
  }

  save() {
    if (this.adminTableOrder) {
      this.adminOrdersProvider.createOrCloseTableOrder(this.table.numberId, true, this.adminTableOrder).then(res => {
        this.dismiss();
      })
    }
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
      this.loadingProvider.dismiss();
    })
  }


  dismiss() {
    this.viewCtrl.dismiss();
  }

}
