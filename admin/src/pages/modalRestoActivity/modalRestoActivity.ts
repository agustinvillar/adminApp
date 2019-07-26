import { Component } from '@angular/core';
import { ViewController, NavParams, AlertController, NavController } from 'ionic-angular';
import { TableMovementsProvider } from "../../providers/tableMovements/tableMovements";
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
  table: Table;
  tableOpeningFamily: TableOpeningFamily;
  timeInTable = "01:25";
  tablesCollectionFamily : Array<TableOpeningFamily>;
  tables: Array<Table>;

  constructor(public nav: NavController, public viewCtrl: ViewController, public navParams: NavParams,
              public alertCtrl: AlertController, public tableMovementsProvider: TableMovementsProvider,public storeProvider: StoreProvider) {
    this.tableOpeningFamily = navParams.get('tableOpeningFamily');
    this.table = navParams.get('table');
    this.tables = this.storeProvider.getFreeTables();

// Sets the Time in Table with how many hours passed since it opened
    var rightNow = moment();
    var endTime = rightNow;
    if(this.tableOpeningFamily.closed){
    endTime = moment(this.tableOpeningFamily.closedAt, "DD-MM-YYYY HH:mm:ss");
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

  changeTable(){
    
  }

  sendWaiter(){
    this.tableOpeningFamily.waiterNeeded = false;
    this.tableMovementsProvider.sendWaiter(this.tableOpeningFamily);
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
