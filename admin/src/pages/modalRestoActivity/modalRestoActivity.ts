import { Component, ViewChild } from '@angular/core';
import { ViewController, NavParams, AlertController, NavController, ToastController, Select } from 'ionic-angular';
import { TableMovementsProvider } from "../../providers/tableMovements/tableMovements";
import * as moment from 'moment';
import { TableOpeningFamily } from '../../models/tableOpeningFamily';
import { Table } from '../../models/table';
import { StoreProvider } from '../../providers/store/store';
import { BookingProvider } from '../../providers/booking/booking';
import { Store } from '../../models/store';
import { CommonCodeProvider } from '../../providers/common-code/common-code';
import { User } from '../../models/user';
import { UserProvider } from '../../providers/user/user';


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
  selectedTable:number;
  tables: Array<Table>;
  store:Store;
  user:User;
  waiters: Array<User>;
  selectedWaiter:any;
  @ViewChild('mySelect') selectRef: Select;

  constructor(public nav: NavController, public viewCtrl: ViewController, public navParams: NavParams,
              public alertCtrl: AlertController,public toastCtrl: ToastController, 
              public tableMovementsProvider: TableMovementsProvider,public storeProvider: StoreProvider,
              public bookingProvider:BookingProvider,public commonCodeProvider:CommonCodeProvider,
              public userProvider:UserProvider) {
    this.tableOpeningFamily = navParams.get('tableOpeningFamily');
    this.table = navParams.get('table');
    this.tables = this.storeProvider.getFreeTables();
    this.selectedTable = this.tableOpeningFamily.tableNumberId;
    this.store = this.storeProvider.getCurrent();
    this.userProvider.getCurrent().take(1).subscribe( usu =>{
      this.user = usu;
    });
    this.userProvider.getWaiters(this.store.id).subscribe(res => {
      this.waiters = res;
    });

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
    this.viewCtrl.dismiss();
  }
  goToOrders(order){
    let data = {  'goToOrders': true, 'order': order};
    
    this.viewCtrl.dismiss(data);
  }


}
