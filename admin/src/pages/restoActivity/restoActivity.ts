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
import { ModalBookingPage } from '../modalBooking/modalBooking';
import { Bookings } from '../../models/bookings';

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


  constructor(public nav: NavController, public tableMovementsProvider: TableMovementsProvider,
    public modalCtrl: ModalController,public events: Events, public userProvider: UserProvider,
    public settingProvider: SettingProvider) {
      events.subscribe('restostatus', (restostatus) =>{
        if(restostatus == false){
          this.userProvider.logout();
          Swal.fire({
            type: 'info',
            title: 'Problema con Base de Datos' ,
            html: 'Error al conectarse con la base de datos. Intente mas tarde.'+
            '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsAccept" type="button" role="button"" class="customSwalBtnRed">' + 'Aceptar' + '</button>',
            showCancelButton: false,
            showConfirmButton: false,
          });
          let btn3 = document.getElementById("btnGiveOptionsAccept");
          btn3.addEventListener("click", (e:Event) => {
            Swal.close();
          });
        }
      });

    // get data from firebase
    this.tablesCollectionFamily =  tableMovementsProvider.getFamilyInitiated();
    events.subscribe('LoadedAllTableMovements', (movements) => {
      this.tablesCollectionFamily = movements;
      events.unsubscribe('LoadedAllTableMovements');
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
}
