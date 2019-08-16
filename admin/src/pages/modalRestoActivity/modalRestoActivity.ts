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
    this.tableMovementsProvider.unsubscribeFromTableMovementFamily();
    this.viewCtrl.dismiss();
  }

  changeTable(){
    let alert = this.alertCtrl.create({
      title: 'Mover mesa',
      subTitle: 'Estás seguro de cambiar el numero de mesa?',
      buttons: [
        {
          text: 'No',
          handler: data => {
            console.log('Cancel clicked');
          }
        },
        {
          text: 'Si',
          handler: data => {

            let date = moment(this.tableOpeningFamily.openedAt,"DD-MM-YYYY HH:mm:ss");
            let day = date.date();
            let month = date.month()+1;
            let tables = this.storeProvider.getTables();
            this.bookingProvider.getBookingCalendarForDay(this.store.id, day, month,tables[this.selectedTable-1].capacity).take(1).subscribe(cal => {
              let fits = this.bookingProvider.getIfTimeFits(this.store, date.format("HH:mm"), cal[0]);
              if (fits) {
                  let updateIntervals = tables[this.selectedTable-1].capacity != tables[this.tableOpeningFamily.tableNumberId -1].capacity
                  this.commonCodeProvider.occuppyTransaction(cal[0],date,this.store,this.selectedTable,this.tableOpeningFamily.tableNumberId,true,updateIntervals);
                  if(updateIntervals){
                    let intervals = this.bookingProvider.getIntervalsToUpdate(this.store, date.format("HH:mm"),cal[0], true);
                    this.bookingProvider.getBookingCalendarForDay(this.store.id, day, month,tables[this.tableOpeningFamily.tableNumberId-1].capacity).take(1).subscribe(cal2 => {
                      let intervals2 = this.bookingProvider.getIntervalsToUpdate(this.store, date.format("HH:mm"),cal2[0], false);
                      if(intervals && intervals2){
                        this.bookingProvider.updateCalendarIntervals(cal[0], intervals);
                        this.bookingProvider.updateCalendarIntervals(cal2[0], intervals2).then(res =>{
                          this.tableOpeningFamily.tableNumberId = this.selectedTable;
                          this.tableMovementsProvider.changeTable(this.tableOpeningFamily);
                          this.tableMovementsProvider.changeTableNumberInFamily(this.tableOpeningFamily);
                          this.tables = this.storeProvider.getFreeTables();
                          let toast = this.toastCtrl.create({
                            message: 'Cambios Guardados!',
                            duration: 3000,
                            position: 'middle'
                          });
                          toast.present();
                        });
                      }else{
                        let alert = this.alertCtrl.create({
                          message: "Hay una reserva para esta mesa, no puede ocuparla",
                          buttons: ['OK']
                        });
                        alert.present();
                      }
                    });
                  }
              }else{
                let alert = this.alertCtrl.create({
                  message: "Hay una reserva para esta mesa, no puede ocuparla",
                  buttons: ['OK']
                });
                alert.present();
              }
            });
          }
        }
      ]
    });
    alert.present();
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

  takeTable(){
    if(!this.tableOpeningFamily.waiter){
      this.tableOpeningFamily.waiter = this.user;
      this.tableMovementsProvider.addWaiter(this.tableOpeningFamily);
    }
  }
  changeWaiter(){
    if(this.selectedWaiter && (!this.tableOpeningFamily.waiter || (this.tableOpeningFamily.waiter && this.tableOpeningFamily.waiter != this.selectedWaiter))){
      this.tableOpeningFamily.waiter = this.selectedWaiter.waiter;
      this.tableMovementsProvider.addWaiter(this.tableOpeningFamily);
    }
  }
  assignTable(){
    this.selectRef.open();
  }

}
