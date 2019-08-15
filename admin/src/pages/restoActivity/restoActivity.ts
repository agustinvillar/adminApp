import { SettingProvider } from './../../providers/setting/setting';
import { Component } from '@angular/core';
import { NavController , ModalController} from 'ionic-angular';
import { TableMovementsProvider } from "../../providers/tableMovements/tableMovements";
import { Order } from "../../models/order";
import { Store } from "../../models/store";
import { TableOpening } from "../../models/tableOpening";
import { ModalRestoActivityPage } from '../modalRestoActivity/modalRestoActivity';
import { OrderPage } from '../order/order';
import { Events } from 'ionic-angular';
import { TableOpeningFamily } from '../../models/tableOpeningFamily';
import { UserProvider } from '../../providers/user/user';
import Swal  from 'sweetalert2';
import { mercadoPago } from '../../app/app.module';
import { TablesPage } from '../tables/tables';
import { Table } from '../../models/table';
import { ModalBookingPage } from '../modalBooking/modalBooking';
import { Bookings } from '../../models/bookings';
import { StoreProvider } from '../../providers/store/store';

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
  tablesCollection : Array<TableOpening>;
  tablesCollectionFamily : Array<TableOpeningFamily>;
  selectedMovement: TableOpening;
  tables:Array<Table>;
  selectedTable:Table;
  selectedIndex:number;

  constructor(public nav: NavController, public tableMovementsProvider: TableMovementsProvider,
    public modalCtrl: ModalController,public events: Events, public userProvider: UserProvider,
    public settingProvider: SettingProvider, public storeProvider:StoreProvider) {
    this.tables = this.storeProvider.getTables();
    this.selectedTable = null;
    // get data from firebase
    this.tablesCollectionFamily =  tableMovementsProvider.getFamilyInitiated();
    events.subscribe('LoadedAllTableMovements', (movements) => {
      this.tablesCollectionFamily = movements;
      events.unsubscribe('LoadedAllTableMovements');
    });
    events.subscribe('foundNewMovement', (movements) => {
      this.tablesCollectionFamily = movements;
    });
    // TODO report by most sale item
    this.settingProvider.checkBillingPermission(mercadoPago.store_id);
  }

 async viewMovement(movement: TableOpeningFamily){
    this.tableMovementsProvider.getTableMovementsFromFamily(movement);
    this.events.subscribe('GotAllTableMovementsFromFamily', (family) => {
      let modal = this.modalCtrl.create(ModalRestoActivityPage, {tableOpeningFamily: family });
      modal.onDidDismiss(data => {
          if (data != null){
            if (data.goToOrders == true){
              this.nav.setRoot(OrderPage,{'order':data.order});
            }
          }
        });
      modal.present();
      this.events.unsubscribe('GotAllTableMovementsFromFamily');
    });
  }

  selectTable(table,i){
    if(this.selectedTable && this.selectedTable.numberId == table.numberId){
      this.selectedTable = null;
      this.selectedIndex = -1;
      document.getElementById(i).classList.remove("selectedSquare");
    }else if(this.selectedTable && this.selectedTable.numberId != table.numberId){
      document.getElementById(this.selectedIndex+'').classList.remove("selectedSquare");
      this.selectedTable = table;
      this.selectedIndex = i;
      document.getElementById(i).classList.add("selectedSquare");
    }else{
      this.selectedTable = table;
      if(this.selectedIndex>-1){
        document.getElementById(i).classList.remove("selectedSquare");
      }
      this.selectedIndex = i;
      document.getElementById(i).classList.add("selectedSquare");
    }
  }

  ionViewWillLeave(){
    this.events.unsubscribe('foundNewMovement');
  }
}
