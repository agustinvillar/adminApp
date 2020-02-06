import { Component } from '@angular/core';
import { NavController, ModalController, Events, MenuController } from 'ionic-angular';
import { Store } from '../../models/store';
import { StoreProvider } from '../../providers/store/store';
import { TableOpeningFamily } from '../../models/tableOpeningFamily';
import { TableMovementsProvider } from '../../providers/tableMovements/tableMovements';
import { ModalRestoActivityPage } from '../modalRestoActivity/modalRestoActivity';
import { OrderPage } from '../order/order';
import { TableOpening } from '../../models/tableOpening';
import { UserProvider } from '../../providers/user/user';
import { ScreenOrientation } from '@ionic-native/screen-orientation'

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
  public pendingTables: Array<TableOpeningFamily>;
  pinMenu: boolean;
  allBadges: any;

  constructor(public navCtrl: NavController,
    public storeProvider: StoreProvider, public tableMovementsProvider: TableMovementsProvider,
    public modalCtrl: ModalController, public events: Events, public menu: MenuController,
    public userProvider:UserProvider, private orientation: ScreenOrientation) {
      orientation.lock(orientation.ORIENTATIONS.PORTRAIT);
      this.events.subscribe('badges', (allbadges)=>{
        this.allBadges = allbadges;
      });
      this.pinMenu = this.userProvider.getPinUnPin();
    this.events.subscribe("pinUnPin", value => {
      this.pinMenu = value;
    });
    this.store = this.storeProvider.getCurrent();
    this.filterTheCorrectPendings();

  }

  filterTheCorrectPendings() {
    let flag = false;
    let tableOpenings: Array<TableOpening> = new Array<TableOpening>();
    this.pendingTables = new Array<TableOpeningFamily>();
    if (this.store.pendingFamilies && this.store.pendingFamilies.length > 0) {
      for (let fam of this.store.pendingFamilies) {
        this.tableMovementsProvider.getTableMovementsFromFamily(fam).then(res=>{ 
          let family:any  = res;
          if (family && family.tableOpeningsDetails) {
            for (let mov of family.tableOpeningsDetails) {
              if (mov.orders) {
                for (let order of mov.orders) {
                  if (!flag && order.status == 'servido') {
                    flag = true;
                    tableOpenings.push(mov);
                  }
                }
              }
            }
            if (flag) {
              this.pendingTables.push(family);
            }
          }
        });
      }
    }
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
}
