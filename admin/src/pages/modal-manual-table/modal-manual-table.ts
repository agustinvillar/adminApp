import { Component } from '@angular/core';
import { NavController, NavParams, ViewController, Events, ModalController } from 'ionic-angular';
import { ModalPage } from '../abstracts/modal';
import { StoreProvider } from '../../providers/store/store';
import { Store } from '../../models/store';
import { AdminOrderStatus, userType } from '../../app/enums';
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
import { Subscription } from 'rxjs';
import { ModalEmittedInvoicePage } from '../modal-emitted-invoice/modal-emitted-invoice';
import { InvoiceProvider } from '../../providers/API/invoice/invoice';
import { AdminPaymentsProvider } from '../../providers/adminOrders/adminPayments';
import { ModalAdminConfirmPaymentPage } from '../modal-admin-confirm-payment/modal-admin-confirm-payment';
import { jsonpCallbackContext } from '@angular/common/http/src/module';
import { User } from '../../models/user';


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
  addingItems: boolean = false;
  orderStatus = AdminOrderStatus;
  canBillAndClose:boolean;


  constructor(public navCtrl: NavController, public navParams: NavParams,
    public viewCtrl: ViewController, public events: Events, public storeProvider: StoreProvider,
    public userProvider: UserProvider, public generalProvider: GeneralProvider,
    public adminOrdersProvider: AdminOrdersProvider, public loadingProvider: LoadingProvider,
    public tableProvider: TableMovementsProvider, public adminOrderProvider: AdminOrdersProvider,
    public commonProvider: CommonCodeProvider, private modalCtrl: ModalController,
    private adminPaymentProvider: AdminPaymentsProvider) {
    super(viewCtrl, events)
    this.adminTableOrder = this.navParams.get('tableOrder');
    this.table = this.navParams.get('table');
    this.store = this.storeProvider.getCurrent();
    if (this.adminTableOrder) this.itemList = this.adminTableOrder.items;
    this.updateTotals();
    if (this.adminTableOrder) {
      this.subscription = this.adminOrderProvider.getAdminOrder(this.adminTableOrder).subscribe(res => {
        let aux: any = res;
        this.adminTableOrder = aux;
        this.itemList = this.adminTableOrder.items;
        this.updateTotals();
      });
    }
  }

  ionViewWillLoad(){
    let usr:User = this.userProvider.getCurrentUser();
    this.canBillAndClose = usr.userType == userType.admin || usr.userType == userType.cahseer;
  }

  ionViewCanLeave() {
    if (this.wasModified && !this.canLeave && !this.addingItems) {
      this.cartQuestion(() => {
        this.canLeave = true;
        this.dismiss();
      });
      return false;
    }
    return true;
  }

  cartQuestion(callBack) {
    this.commonProvider.showConfirmationSwal('Desea descartar el carrito?', () => {
      callBack();
    });
  }


  administrateTable() {
    if (this.wasModified && !this.canLeave && !this.addingItems) {
      this.cartQuestion(() => {
        this.canLeave = true;
        this.openAdminTableModal();
      });
    } else {
      this.openAdminTableModal();
    }
  }

  openAdminTableModal() {
    let modal = this.modalCtrl.create(ModalAdministrateTablePage, { tableFamily: this.adminTableOrder, manual: true }, { enableBackdropDismiss: false });
    modal.present();
  }

  isAddingItems(value) {
    this.addingItems = value;
  }

  async payTable() {
    let modal = this.modalCtrl.create(ModalAdminConfirmPaymentPage, { payment: this.adminTableOrder.payments[0], adminOrder: this.adminTableOrder }, { enableBackdropDismiss: true });
    modal.present();
  }

  printTable() {
    this.commonProvider.calculateAdminOrderTotal(this.adminTableOrder);
    if (this.adminTableOrder.total && this.adminTableOrder.total > 0) {
      let modal = this.modalCtrl.create(ModalPayAdminOrderPage, { adminOrder: this.adminTableOrder },
        { cssClass: 'modal-align-center-larger' });
      modal.onDidDismiss(res => {
      });
      modal.present();
    } else {
      if (this.wasModified && !this.canLeave && !this.addingItems) {
        this.cartQuestion(() => {
          this.canLeave = true;
          this.closeWithNoConsumption();
        });
      } else {
        this.closeWithNoConsumption();
      }
    }
  }

  closeWithNoConsumption() {
    this.commonProvider.showConfirmationSwal(MSG_NO_CONSUMPTION_WARNING, () => {
      this.closeTable();
    })
  }



  seeInvoices() {
    let modal = this.modalCtrl.create(ModalEmittedInvoicePage, { adminOrder: this.adminTableOrder },
      { cssClass: 'modal-align-center-larger' });
    modal.onDidDismiss(res => {
    });
    modal.present();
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
    this.commonProvider.calculateAdminOrderTotal(this.adminTableOrder);
    this.artisticCutleryTotal = this.adminTableOrder.totalArtisticCutlery ? this.adminTableOrder.totalArtisticCutlery : null;
    this.cutleryTotal = this.adminTableOrder.totalCutlery ? this.adminTableOrder.totalCutlery : null;
    this.discountTotal = this.adminTableOrder.totalDiscounts ? this.adminTableOrder.totalDiscounts : null;
  }

  addToAdminOrder() {
    this.loadingProvider.present('guardando orden...')
    this.adminOrderProvider.addNewItemsToTable(this.adminTableOrder, this.newList).then(res => {
      this.updateTotals();
      this.loadingProvider.dismiss();
    })
  }

  dismiss() {
    if (this.subscription) this.subscription.unsubscribe();
    this.viewCtrl.dismiss();
  }

}
