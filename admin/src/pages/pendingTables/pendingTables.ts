import { Component } from '@angular/core';
import { NavController, ModalController, Events, Loading, LoadingController } from 'ionic-angular';
import { Store } from '../../models/store';
import { StoreProvider } from '../../providers/store/store';
import { TableOpeningFamily } from '../../models/tableOpeningFamily';
import { TableMovementsProvider } from '../../providers/tableMovements/tableMovements';
import { ModalRestoActivityPage } from '../modalRestoActivity/modalRestoActivity';
import { OrderPage } from '../order/order';
import { UserProvider } from '../../providers/user/user';
import moment from 'moment';

@Component({
  selector: 'page-pendingTables',
  templateUrl: 'pendingTables.html',
})
export class PendingTablesPage {
  public store: Store;
  public pendingTables;
  loading: Loading;

  constructor(
    public navCtrl: NavController, public storeProvider: StoreProvider, public tableMovementsProvider: TableMovementsProvider,
    public modalCtrl: ModalController, public events: Events, public loadingCtrl: LoadingController,
    public userProvider: UserProvider
  ) {    
    this.store = this.storeProvider.getCurrent();
    this.loading = this.loadingCtrl.create({
      content: 'Cargando mesas ...',
    });
    this.loading.present();
    this.filterTheCorrectPendings();
  }

  async filterTheCorrectPendings() {
    this.storeProvider.getPendingTables().subscribe(res => {
      this.pendingTables = res.sort((a, b) => {
        if(moment(a.family.openedAt) > moment(b.family.openedAt))
          return 1;
        if (moment(a.family.openedAt) < moment(b.family.openedAt))
          return -1;
        return 0;
      });

    })
    this.loading.dismiss();
  }

  async viewMovement(movement: TableOpeningFamily) {
    let modal = this.modalCtrl.create(ModalRestoActivityPage, { pending: movement, fromPending: true });
    modal.onDidDismiss(data => {
      if (data != null) {
        if (data.goToOrders == true) {
          this.navCtrl.setRoot(OrderPage, { 'order': data.order });
        }
      }
    });
    modal.present();
  }
}
