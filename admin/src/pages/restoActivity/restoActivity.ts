import { Component } from '@angular/core';
import { NavController , ModalController} from 'ionic-angular';
import { ReportProvider } from "../../providers/report/report";
import { OrderProvider } from "../../providers/order/order";
import { TableMovementsProvider } from "../../providers/tableMovements/tableMovements";
import { Order } from "../../models/order";
import { Store } from "../../models/store";
import { Table } from "../../models/table";
import { TableOpening } from "../../models/tableOpening";
import { ModalRestoActivityPage } from '../modalRestoActivity/modalRestoActivity';
import { NotificationBadgesProvider } from "../../providers/notificationBadges/notificationBadges";
import { OrderPage } from '../order/order';
import { Events } from 'ionic-angular';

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
  selectedMovement: TableOpening;


  constructor(public nav: NavController, public reportProvider: ReportProvider,public events: Events,public tableMovementsProvider: TableMovementsProvider,
    public modalCtrl: ModalController,public orderProvider: OrderProvider, public notificationBadgesProvider: NotificationBadgesProvider) {
    // get data from firebase
    notificationBadgesProvider.removeActivity();
    tableMovementsProvider.all().subscribe(movements => {
      this.tablesCollection = movements;
    });
    // TODO report by most sale item
  }

  viewMovement(movement: TableOpening){
    this.orderProvider.getOrdersForTable(movement).subscribe(orders => {

      movement.orders = orders;

    });
    let modal = this.modalCtrl.create(ModalRestoActivityPage, {tableOpening: movement});
    console.log("mando el table opening y mis ordenes son ",movement.orders );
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
