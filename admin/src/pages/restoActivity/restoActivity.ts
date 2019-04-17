import { Component } from '@angular/core';
import { NavController , ModalController} from 'ionic-angular';
import { ReportProvider } from "../../providers/report/report";
import { TableMovementsProvider } from "../../providers/tableMovements/tableMovements";
import { Order } from "../../models/order";
import { Store } from "../../models/store";
import { Table } from "../../models/table";
import { TableOpening } from "../../models/tableOpening";
import { ModalRestoActivityPage } from '../modalRestoActivity/modalRestoActivity';
import { OrderPage } from '../order/order';
import { TableOpeningFamily } from '../../models/tableOpeningFamily';

/*
 Generated class for the LoginPage page.

 See http://ionicframework.com/docs/v2/components/#navigation for more info on
 Ionic pages and navigation.
 */
@Component({
  selector: 'page-restoActivity',
  templateUrl: 'restoActivity.html',
})
export class RestoActivityPage {
  orders: Array<Order>;
  store: Store;
  tablesCollection : Array<TableOpening>;
  tablesCollectionFamily : Array<TableOpeningFamily>;
  selectedMovement: TableOpening;


  constructor(public nav: NavController, public reportProvider: ReportProvider,public tableMovementsProvider: TableMovementsProvider,
    public modalCtrl: ModalController) {
    // get data from firebase
    tableMovementsProvider.all().subscribe(movements => {
      console.log("my movements", movements);
      this.tablesCollectionFamily = movements;
    });
    // TODO report by most sale item
  }

  async viewMovement(movement: TableOpeningFamily){
    await this.tableMovementsProvider.getTableMovementsFromFamily(movement);
    let modal = this.modalCtrl.create(ModalRestoActivityPage, {tableOpeningFamily: movement});
    modal.onDidDismiss(data => {
        if (data != null){
          if (data.goToOrders == true){
            this.nav.setRoot(OrderPage,{'order':data.order});
          }
        }
      });
    modal.present();
  }
}
