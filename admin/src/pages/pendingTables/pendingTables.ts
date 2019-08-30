import { Component } from '@angular/core';
import { NavController, NavParams, ModalController, Events } from 'ionic-angular';
import { Store } from '../../models/store';
import { StoreProvider } from '../../providers/store/store';
import { TableOpeningFamily } from '../../models/tableOpeningFamily';
import { TableMovementsProvider } from '../../providers/tableMovements/tableMovements';
import { ModalRestoActivityPage } from '../modalRestoActivity/modalRestoActivity';
import { OrderPage } from '../order/order';

/**
 * Generated class for the PreviewRestoModalPage page.
 *
 * See https://ionicframework.com/docs/components/#navigation for more info on
 * Ionic pages and navigation.
 */

@Component({
  selector: 'page-pendingTables',
  templateUrl: 'pendingTables.html',
})
export class PendingTablesPage {

  public store: Store;

  constructor(public navCtrl: NavController, public navParams: NavParams,
     public storeProvider:StoreProvider, public tableMovementsProvider:TableMovementsProvider,
     public modalCtrl: ModalController,public events: Events,) {

    this.store = this.storeProvider.getCurrent();

  }

  async viewMovement(movement: TableOpeningFamily){
    this.tableMovementsProvider.getTableMovementsFromFamily(movement);
    this.events.subscribe('GotAllTableMovementsFromFamily', (family) => {
      let modal = this.modalCtrl.create(ModalRestoActivityPage, {tableOpeningFamily: family });
      modal.onDidDismiss(data => {
          if (data != null){
            if (data.goToOrders == true){
              this.navCtrl.setRoot(OrderPage,{'order':data.order});
            }
          }
        });
      modal.present();
      this.events.unsubscribe('GotAllTableMovementsFromFamily');
    });
  }


}
