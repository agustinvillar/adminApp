import { Component } from '@angular/core';
import { NavController, ModalController, Events, MenuController, Loading, LoadingController } from 'ionic-angular';
import { Store } from '../../models/store';
import { StoreProvider } from '../../providers/store/store';
import { TableOpeningFamily } from '../../models/tableOpeningFamily';
import { TableMovementsProvider } from '../../providers/tableMovements/tableMovements';
import { ModalRestoActivityPage } from '../modalRestoActivity/modalRestoActivity';
import { OrderPage } from '../order/order';
import { TableOpening } from '../../models/tableOpening';
import { UserProvider } from '../../providers/user/user';
import { PageTypeInterface } from '../interfaces/pageType';
import * as Enums from '../../app/enums';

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
export class PendingTablesPage implements PageTypeInterface{

  public store: Store;
  public pendingTables: Array<TableOpeningFamily>;
  pinMenu: boolean;
  allBadges: any;
  loading: Loading;

  constructor(public navCtrl: NavController,
    public storeProvider: StoreProvider, public tableMovementsProvider: TableMovementsProvider,
    public modalCtrl: ModalController, public events: Events, public menu: MenuController, public loadingCtrl: LoadingController,
    public userProvider: UserProvider) {
      this.events.subscribe('badges', (allbadges)=>{
        this.allBadges = allbadges;
      });
      this.pinMenu = this.userProvider.getPinUnPin();
    this.events.subscribe("pinUnPin", value => {
      this.pinMenu = value;
    });
    this.store = this.storeProvider.getCurrent();
    this.loading = this.loadingCtrl.create({
      content: 'cargando mesas...',
    });
    this.loading.present();
    this.filterTheCorrectPendings();

  }

  async filterTheCorrectPendings() {
    let flag = false;
    let tableOpenings: Array<TableOpening> = new Array<TableOpening>();
    this.pendingTables = this.store.pendingFamilies;
    this.loading.dismiss();
  }

  async viewMovement(movement: TableOpeningFamily) {
    let modal = this.modalCtrl.create(ModalRestoActivityPage, { tableOpeningFamily: movement, fromPending: true });
    modal.onDidDismiss(data => {
      if (data != null) {
        if (data.goToOrders == true) {
          this.navCtrl.setRoot(OrderPage, { 'order': data.order });
        }
      }
    });
    modal.present();
  }

  openMenu() {
    this.menu.open();
  }

  getType() {
    return Enums.PageType.Page
  }
}
