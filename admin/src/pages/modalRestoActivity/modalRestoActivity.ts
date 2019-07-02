import { Component } from '@angular/core';
import { NavController, ViewController, NavParams, AlertController } from 'ionic-angular';
import { TableMovementsProvider } from "../../providers/tableMovements/tableMovements";
import { TableOpening } from "../../models/tableOpening";
import { OrderPage } from '../order/order';
import * as moment from 'moment';
import { TableOpeningFamily } from '../../models/tableOpeningFamily';
import { Table } from '../../models/table';
import { StoreProvider } from '../../providers/store/store';



/*
 Generated class for the LoginPage page.

 See http://ionicframework.com/docs/v2/components/#navigation for more info on
 Ionic pages and navigation.
 */
@Component({
  selector: 'page-modalRestoActivity',
  templateUrl: 'modalRestoActivity.html',
})
export class ModalRestoActivityPage {
  tables: Table;
  tableOpeningFamily: TableOpeningFamily;
  timeInTable = "01:25";
  tablesCollectionFamily : Array<TableOpeningFamily>;
  table: Array<Table>;

  constructor(public nav: NavController, public viewCtrl: ViewController, public navParams: NavParams,
              public alertCtrl: AlertController, public tableMovementsProvider: TableMovementsProvider, public storeProvider: StoreProvider) {
    this.tableOpeningFamily = navParams.get('tableOpeningFamily');
    this.tables = navParams.get('table');
    this.table = storeProvider.getTables();

// Sets the Time in Table with how many hours passed since it opened
    var rightNow = moment();
    var endTime = rightNow;
    if(this.tableOpeningFamily.closed){
      var endTime = moment(this.tableOpeningFamily.closedAt, "DD-MM-YYYY HH:mm:ss");
    }
    var startedAt =  moment(this.tableOpeningFamily.openedAt,"DD-MM-YYYY HH:mm:ss");
    var differenceInHours = (endTime.diff(startedAt, 'hours', true)).toFixed();
    var differenceInMinutes = (endTime.diff(startedAt, 'minutes', true)%60).toFixed();
    if(Number(differenceInMinutes)<10){
      differenceInMinutes="0"+differenceInMinutes;
    }
    this.timeInTable =  differenceInHours+":"+differenceInMinutes;
   
  }

  // dismiss modal
  dismiss() {
    this.tableMovementsProvider.unsubscribeFromTableMovementFamily();
    this.viewCtrl.dismiss();
  }

  sendWaiter(){
    this.tableOpeningFamily.waiterNeeded = false;
    let alert = this.alertCtrl.create({
      title: 'Mesa Atendida',
      subTitle: 'Mozo enviado a mesa',
      buttons: [
        {
          text: 'OK',
          handler: data => {
          }
        }
      ]
    });
    alert.present();
  }

  goToOrders(order){
    let data = {  'goToOrders': true, 'order': order};
    
    this.viewCtrl.dismiss(data);
  }

  hide(){
    let x = document.getElementById('hidethis');
    if(x.style.display === "none"){
      x.style.display = "block";
    }
    else{
      x.style.display = "none";
    }
  }

}
