import { Component } from '@angular/core';
import { NavController, NavParams, ViewController, ModalController, Events } from 'ionic-angular';
import { CategoryStore } from '../../models/categoryStore';
import { StoreProvider } from '../../providers/store/store';
import { ItemProvider } from '../../providers/item/item';
import { ModalPage } from '../abstracts/modal';
import { TableOpening } from '../../models/tableOpening';
import { TableMovementsProvider } from '../../providers/tableMovements/tableMovements';
import { Subscription } from 'rxjs';
import { ERROR_CANT_ADD_ORDER, ERROR_CART_ADD_ITEM_STORE } from '../../providers/errors';
import Swal from 'sweetalert2';
import { CartItem } from '../../models/cart-item';
import { CommonCodeProvider } from '../../providers/common-code/common-code';
import { LoadingProvider } from '../../providers/loading/loading';
import { SettingProvider } from '../../providers/setting/setting';
import { GeneralProvider } from '../../providers/API/general/general';
import { OrderProvider } from '../../providers/order/order';
import { Store } from '../../models/store';
import { SRIntegrationProvider } from '../../providers/SRIntegration/SRIntegration';
import { Order } from '../../models/order';
import { AdminTableOrder } from '../../models/adminTableOrder';
import { AdminOrderStatus } from '../../app/enums';
import { AdminOrdersProvider } from '../../providers/adminOrders/adminOrders';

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
  store: Store;
  tableOpeningFamilyRef: string;
  tableOpening: TableOpening;
  adminTableOrder: AdminTableOrder;
  categoryStore: Array<CategoryStore>;
  subscription: Subscription;
  itemList: Array<CartItem>;
  newList: Array<CartItem>;
  wasModified: boolean = false;
  canLeave: boolean = false;
  addingItems: boolean = false;
  manual: boolean;

  constructor(public viewCtrl: ViewController, public events: Events, public navCtrl: NavController, public navParams: NavParams,
    public storeProvider: StoreProvider, public itemProvider: ItemProvider,
    public modalCtrl: ModalController, public tableMovementsProvider: TableMovementsProvider,
    public commonProvider: CommonCodeProvider, public loadingProvider: LoadingProvider,
    public settingsProvider: SettingProvider, public generalProvider: GeneralProvider,
    public orderProvider: OrderProvider, public srIntegrationProvider: SRIntegrationProvider,
    public adminOrderProvider: AdminOrdersProvider) {
    super(viewCtrl, events)
    this.store = this.storeProvider.getCurrent();
    this.tableOpening = this.navParams.get('tableOpening');
    this.tableOpeningFamilyRef = this.navParams.get('tableOpeningFamilyRef');
    this.adminTableOrder = this.navParams.get('adminTableOrder');
    this.manual = this.adminTableOrder != null || this.adminTableOrder != undefined;
  }

  ionViewDidLoad() {
    if (this.tableOpening) {
      this.itemList = [];
      this.subscription = this.tableMovementsProvider.getFamilyByIdSubscription(this.tableOpeningFamilyRef).subscribe(res => {
        this.tableOpening = this.tableMovementsProvider.getTableOpeningFromFamily(res, this.tableOpening.userId);
        if (this.tableMovementsProvider.orderCantBeAdded(this.tableOpening)) {
          this.showErrorMessage(ERROR_CANT_ADD_ORDER);
          this.dismiss();
        }
      });
    } else if (this.adminTableOrder) {
      this.itemList = this.adminTableOrder.items && this.adminTableOrder.items.length > 0 ? this.adminTableOrder.items : [];
    } else return;
  }

  itemListWasModified(modified) {
    this.wasModified = modified;
  }

  setNewList(data: {
    items: CartItem[],
    total: number
  }) {
    this.loadingProvider.present('creando orden...');
    this.newList = data.items;
    if (this.tableOpening) {
      this.addToTableOpening();
    } else {
      this.wasModified = false;
      this.adminOrderProvider.addNewItemsToTable(this.adminTableOrder, this.newList).then(res => {
        this.loadingProvider.dismiss();
      })
    }
  }

  async addToTableOpening() {
    if (this.tableMovementsProvider.orderCantBeAdded(this.tableOpening)) {
      return this.showErrorMessage(ERROR_CANT_ADD_ORDER);
    }
    try {
      const orderNum = await this.settingsProvider.getOrderNumberAndIncrease();
      const increDate = await this.generalProvider.getServerIncrementalAndDate();
      let orders: Order[] = await this.orderProvider.add({
        items: this.newList,
        tableOpeningFamilyId: this.tableOpeningFamilyRef,
        tableOpening: this.tableOpening,
        incremental: increDate,
        store: this.store,
        orderNum: orderNum
      });
      await this.orderProvider.addOrderFamily({
        items: this.newList,
        tableOpening: this.tableOpening,
        tableOpeningFamilyId: this.tableOpeningFamilyRef,
        store: this.store,
        increDate
      });
      this.wasModified = false;
      if (this.srIntegrationProvider.isSRStore(this.store)) {
        this.srIntegrationProvider.sendOrdersToSoftRestaurant({
          store: this.store,
          orders: orders,
          tableNumber: this.tableOpening.tableNumber,
          tableOpening: this.tableOpening
        });
      }
      this.viewCtrl.dismiss({ addedItem: true });
      this.loadingProvider.dismiss();
    } catch (error) {
      const errorText = error;
      this.showErrorMessage(errorText);
      this.loadingProvider.dismiss();
    }
  }

  isAddingItems(value) {
    this.addingItems = value;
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

  ionViewDidLeave() {
    if (this.subscription) this.subscription.unsubscribe();
  }

  showErrorMessage(message: string) {
    Swal({
      type: 'info',
      title: 'Error',
      html:
        message +
        '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsAccept" type="button" role="button"" class="customSwalBtnRed">' +
        'Aceptar' +
        '</button>',
      showCancelButton: false,
      showConfirmButton: false,
    });
    let btn3 = document.getElementById('btnGiveOptionsAccept');
    btn3.addEventListener('click', (e: Event) => {
      Swal.close();
    });
  }
}
