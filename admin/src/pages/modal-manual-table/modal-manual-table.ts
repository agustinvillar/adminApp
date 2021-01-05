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
  tableOrder: AdminTableOrder;
  tableNumber:number;
  store: Store;


  constructor(public navCtrl: NavController, public navParams: NavParams,
    public viewCtrl: ViewController, public events: Events, public storeProvider: StoreProvider,
    public userProvider: UserProvider, public generalProvider: GeneralProvider, 
    public adminOrdersProvider:AdminOrdersProvider, public loadingProvider:LoadingProvider, 
    public tableProvider:TableMovementsProvider) {
    super(viewCtrl, events)
    this.loadingProvider.present('aasda');
    this.tableOrder = this.navParams.get('tableOrder');
    this.tableNumber = this.navParams.get('tableNumber');
    this.store = this.storeProvider.getCurrent();
    if (!this.tableOrder && this.tableNumber) {
      this.tableOrder = {
        storeId: this.store.id,
        storeName: this.store.name,
        closed:false,
        status: AdminOrderStatus.OPEN,
        type: AdminOrderType.TABLE,
        openedAt: this.generalProvider.getCalculatedTime().format('YYYY-MM-DD HH:mm'),
        orderNumber: Date.now() + '',
        notes: "",
        adminCustomer: null,
        adminUser: this.userProvider.getCurrentUser(),
        timeOflastStatusChanged: this.generalProvider.getCalculatedTime().format('YYYY-MM-DD HH:mm'),
        items: [], 
        tableNumberId: this.tableNumber,
      }
    }
    this.loadingProvider.dismiss();
  }

  save(){
    if(this.tableOrder){
      this.tableProvider.transactionManualOpen(this.tableNumber).then(res=>{
        this.adminOrdersProvider.addOrder(this.tableOrder);
      })
    }
  }

  dismiss() {
    this.viewCtrl.dismiss();
  }

}
