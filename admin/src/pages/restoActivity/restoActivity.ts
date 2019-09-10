import { SettingProvider } from './../../providers/setting/setting';
import { Component, ViewChild } from '@angular/core';
import { NavController, ModalController, AlertController, ToastController, Select } from 'ionic-angular';
import { TableMovementsProvider } from "../../providers/tableMovements/tableMovements";
import { Order } from "../../models/order";
import { Store } from "../../models/store";
import { TableOpening } from "../../models/tableOpening";
import { ModalRestoActivityPage } from '../modalRestoActivity/modalRestoActivity';
import { OrderPage } from '../order/order';
import { Events } from 'ionic-angular';
import { TableOpeningFamily } from '../../models/tableOpeningFamily';
import { UserProvider } from '../../providers/user/user';
import Swal from 'sweetalert2';
declare let swal: any;
import { mercadoPago } from '../../app/app.module';
import { TablesPage } from '../tables/tables';
import { Table } from '../../models/table';
import { ModalBookingPage } from '../modalBooking/modalBooking';
import { Bookings } from '../../models/bookings';
import { CommonCodeProvider } from '../../providers/common-code/common-code';
import { StoreProvider } from '../../providers/store/store';
import { User } from '../../models/user';
import { BookingProvider } from '../../providers/booking/booking';
import * as moment from 'moment';
import { ModalLogPage } from '../modalLog/modalLog';
import { timeout } from 'rxjs/operators';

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
  tablesCollection: Array<TableOpening>;
  tablesCollectionFamily: Array<TableOpeningFamily>;
  selectedMovement: TableOpeningFamily;
  selectedTable: Table;
  store: Store;
  user: User;
  waiters: Array<User>;
  selectedWaiter: any;
  changeTableNum: number;
  freeTables: Array<Table> = null;
  changedTable: boolean = false;
  timeInTable: string;
  resValue: number;
  firstInit: boolean = false;
  loadingOrders: boolean;
  selectedOrderArray: Array<Order>;
  closedDay: boolean;

  @ViewChild('mySelect') selectRef: Select;

  constructor(public nav: NavController, public tableMovementsProvider: TableMovementsProvider,
    public modalCtrl: ModalController, public events: Events, public userProvider: UserProvider,
    public settingProvider: SettingProvider, public storeProvider: StoreProvider,
    public alertCtrl: AlertController, public bookingProvider: BookingProvider,
    public toastCtrl: ToastController, public commonCodeProvider: CommonCodeProvider) {


    this.loadingOrders = true;
    this.selectedTable = null;

    this.userProvider.getCurrent().take(1).subscribe(usu => {
      this.user = usu;
    });
    this.store = this.storeProvider.getCurrent();
    // get data from firebase
    this.tablesCollectionFamily = tableMovementsProvider.getFamilyInitiated();
    events.subscribe('foundNewMovement', (movements) => {
      this.tablesCollectionFamily = movements;
      if (this.selectedTable) {
        this.checkIfMovement();
      }
    });
    this.settingProvider.checkBillingPermission(mercadoPago.store_id);
    this.events.unsubscribe('GotStore');
    if (this.store) {
      this.closedDay = this.store.availability && this.commonCodeProvider.checkIfTodayIsClosedDayCalendar(this.store);
    }

    events.subscribe('StoreUpdated', (store) => {
      this.store = store;
      this.closedDay = store.availability && this.commonCodeProvider.checkIfTodayIsClosedDayCalendar(this.store);
      if (!this.firstInit) {
        this.firstInit = true;
        this.freeTables = this.storeProvider.getFreeTables();
        this.userProvider.getWaiters(this.store.id).subscribe(res => {
          this.waiters = res;
        });
      }
    });
    // TODO report by most sale item
  }

  hide() {
    let x = document.getElementById('hidethis');
    if (x.style.display === "none") {
      x.style.display = "block";
    }
    else {
      x.style.display = "none";
    }
  }
  changeTable() {
    if (this.changeTableNum != this.selectedTable.numberId) {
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
              let date = moment(this.selectedMovement.openedAt, "DD-MM-YYYY HH:mm:ss");
              let day = date.date();
              let month = date.month() + 1;
              let tables = this.storeProvider.getTables();
              this.bookingProvider.getBookingCalendarForDay(this.store.id, day, month, tables[this.changeTableNum - 1].capacity).take(1).subscribe(cal => {
                this.bookingProvider.getNextDayCalendar(cal[0]);
                this.events.subscribe("FoundNextCale", (nextCale) => {
                  let fits = this.bookingProvider.getIfTimeFits(this.store, date.format("HH:mm"), cal[0],nextCale,false);
                if (fits) {
                  let updateIntervals = tables[this.changeTableNum - 1].capacity != tables[this.selectedMovement.tableNumberId - 1].capacity
                  if (updateIntervals) {
                    let intervals = this.bookingProvider.getIntervalsToUpdate(this.store, date.format("HH:mm"), cal[0], true, false);
                    let intervals3;
                    this.events.subscribe("SecondIntervalToUpdate",(int3) => {
                    intervals3 = int3;
                    this.events.unsubscribe("SecondIntervalToUpdate");
                    this.bookingProvider.getBookingCalendarForDay(this.store.id, day, month, tables[this.selectedMovement.tableNumberId - 1].capacity).take(1).subscribe(cal2 => {
                      let intervals2 = this.bookingProvider.getIntervalsToUpdate(this.store, date.format("HH:mm"), cal2[0], false, false);
                      let intervals4;
                      this.events.subscribe("SecondIntervalToUpdate",(int4) => {
                        intervals4 = int4;
                        this.events.unsubscribe("SecondIntervalToUpdate");
                      if (intervals && intervals2) {
                        try {
                          this.commonCodeProvider.occuppyTransaction(cal[0], date, this.store, this.changeTableNum, this.selectedMovement.tableNumberId, true, updateIntervals)
                          this.events.subscribe("changeTableTransaction", r => {
                            if(intervals3 && intervals3.intervals && intervals3.intervals.length >0){
                              this.bookingProvider.updateCalendarIntervals(intervals3.calendar, intervals3.intervals);
                            }
                            if(intervals4 && intervals4.intervals && intervals4.intervals.length >0){
                              this.bookingProvider.updateCalendarIntervals(intervals4.calendar, intervals4.intervals);
                            }
                            this.bookingProvider.updateCalendarIntervals(cal[0], intervals);
                            this.bookingProvider.updateCalendarIntervals(cal2[0], intervals2).then(res => {
                              this.selectedMovement.tableNumberId = this.changeTableNum;
                              this.tableMovementsProvider.changeTable(this.selectedMovement);
                              this.tableMovementsProvider.changeTableNumberInFamily(this.selectedMovement);
                              this.freeTables = this.storeProvider.getFreeTables();
                              this.selectedTable = tables[this.changeTableNum - 1];
                              let toast = this.toastCtrl.create({
                                message: 'Cambios Guardados!',
                                duration: 3000,
                                position: 'middle'
                              });
                              toast.present();
                              this.events.unsubscribe("changeTableTransaction");
                            });
                          });
                        } catch (err) {
                          let alert = this.alertCtrl.create({
                            message: "La mesa ya no esta disponible",
                            buttons: ['OK']
                          });
                          alert.present();
                        }
                      } else {
                        let alert = this.alertCtrl.create({
                          message: "Hay una reserva para esta mesa, no puede ocuparla",
                          buttons: ['OK']
                        });
                        alert.present();
                      }
                    });
                    });
                  });
                  } else {
                    this.commonCodeProvider.occuppyTransaction(cal[0], date, this.store, this.changeTableNum, this.selectedMovement.tableNumberId, true, false);
                    this.selectedMovement.tableNumberId = this.changeTableNum;
                    this.tableMovementsProvider.changeTable(this.selectedMovement);
                    this.tableMovementsProvider.changeTableNumberInFamily(this.selectedMovement);
                    this.freeTables = this.storeProvider.getFreeTables();
                    this.selectedTable = tables[this.changeTableNum - 1];
                    let toast = this.toastCtrl.create({
                      message: 'Cambios Guardados!',
                      duration: 3000,
                      position: 'middle'
                    });
                    toast.present();
                    this.changedTable = true;
                  }
                } else {
                  let alert = this.alertCtrl.create({
                    message: "Hay una reserva para esta mesa, no puede ocuparla",
                    buttons: ['OK']
                  });
                  alert.present();
                }
                this.events.unsubscribe("FoundNextCale");
               });
              });
            }
          }
        ]
      });
      alert.present();
    } else {
      let alert = this.alertCtrl.create({
        message: "Elija una mesa diferente",
        buttons: ['OK']
      });
      alert.present();
    }
  }

  sendWaiter() {
    this.selectedMovement.waiterNeeded = false;
    this.tableMovementsProvider.sendWaiter(this.selectedMovement);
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

  openClose(open) {
    let date = moment();
    let day = date.date();
    let month = date.month() + 1;
    let table = this.selectedTable;
    this.bookingProvider.getBookingCalendarForDay(this.store.id, day, month, table.capacity).take(1).subscribe(cal => {
      this.bookingProvider.getNextDayCalendar(cal[0]);
      this.events.subscribe("FoundNextCale", (nextCale) => {

      let fits = this.bookingProvider.getIfTimeFits(this.store, date.format("HH:mm"), cal[0],nextCale, false);
      if (fits || open) {
        this.commonCodeProvider.occuppyTransaction(cal[0], date, this.store, table.numberId, null, !open, true).then(res => {
          this.events.subscribe("SecondIntervalToUpdate",(int) => {
            let secondInt = int;
            this.events.unsubscribe("SecondIntervalToUpdate");

          let intervals = this.bookingProvider.getIntervalsToUpdate(this.store, date.format("HH:mm"), cal[0], !open, false);
          if(secondInt && secondInt.intervals && secondInt.intervals.length>0){
            this.bookingProvider.updateCalendarIntervals(secondInt.calendar, secondInt.intervals);
          }
          this.bookingProvider.updateCalendarIntervals(cal[0], intervals);
          let toast = this.toastCtrl.create({
            message: 'Cambios Guardados!',
            duration: 3000,
            position: 'middle'
          });
          toast.present();
          table.isBusy = !open;
          });
        });
      } else {
        let alert = this.alertCtrl.create({
          message: "Hay una reserva para esta mesa, no puede ocuparla",
          buttons: ['OK']
        });
      }
    });
    });
  }
  takeTable() {
    this.selectedMovement.waiter = this.user;
    this.tableMovementsProvider.addWaiter(this.selectedMovement);
    this.commonCodeProvider.assignWaiter(this.store, this.selectedTable.numberId);
  }
  changeWaiter() {
    if (this.selectedWaiter && (!this.selectedMovement.waiter || (this.selectedMovement.waiter && this.selectedMovement.waiter != this.selectedWaiter))) {
      this.selectedMovement.waiter = this.selectedWaiter.waiter;
      this.tableMovementsProvider.addWaiter(this.selectedMovement);
      this.commonCodeProvider.assignWaiter(this.store, this.selectedTable.numberId);
    }
  }
  assignTable() {
    this.selectRef.open();
  }

  ionViewWillLeave() {
    this.events.unsubscribe('foundNewMovement');
  }

  selectTable(table) {
    this.loadingOrders = true;
    if (this.selectedTable && this.selectedTable.numberId == table.numberId) {
      this.selectedTable = null;
    } else {
      this.selectedTable = table;
      this.checkIfMovement();
    }
  }
  checkIfMovement() {
    if (this.tablesCollectionFamily) {
      let mov = this.tablesCollectionFamily.filter(m => m.tableNumberId == this.selectedTable.numberId && !m.closed);
      mov.sort(function(a, b) {
        if (a.createdAt < b.createdAt) {
          return -1;
        }
        if (a.createdAt > b.createdAt) {
          return 1;
        }
        return 0;
      });
      if (mov && mov[0] && !mov[0].closed) {
        this.selectedMovement = mov[0];
        this.freeTables = this.storeProvider.getFreeTables();
        this.tableMovementsProvider.getTableMovementsFromFamily(this.selectedMovement);
        this.storeProvider.updateTableNotification(this.store, this.selectedMovement.tableNumberId);

        this.events.subscribe('GotAllTableMovementsFromFamily', (family) => {
          this.selectedMovement = family;
          this.calculateTotalOrders();
          this.loadingOrders = false;
          // this.nav.setRoot(OrderPage, { 'order': data.order });
          if (this.selectedMovement && this.selectedTable && this.selectedMovement.tableNumberId != this.selectedTable.numberId) {
            this.checkIfMovement();
          }
          this.events.unsubscribe('GotAllTableMovementsFromFamily');
        });
        this.changeTableNum = this.selectedMovement.tableNumberId;
        var rightNow = moment();
        var endTime = rightNow;
        setTimeout(() => {
          if (timeout) {
            this.loadingOrders = false;
          }
        }, 1000);
        if (this.selectedMovement.closed) {
          endTime = moment(this.selectedMovement.closedAt, "DD-MM-YYYY HH:mm:ss");
        }
        var startedAt = moment(this.selectedMovement.openedAt, "DD-MM-YYYY HH:mm:ss");
        var differenceInHours = (endTime.diff(startedAt, 'hours', true)).toFixed();
        var differenceInMinutes = (endTime.diff(startedAt, 'minutes', true) % 60).toFixed();
        if (Number(differenceInMinutes) < 10) {
          differenceInMinutes = "0" + differenceInMinutes;
        }
        this.timeInTable = differenceInHours + ":" + differenceInMinutes;

      } else {
        this.selectedMovement = null;
      }
    }
  }


  calculateTotalOrders() {
    this.selectedOrderArray = [];
    for (let op of this.selectedMovement.tableOpeningsDetails) {
      if (op.orders && op.orders.length > 0) {
        for (let or of op.orders) {
          this.selectedOrderArray.push(or);
        }
      }
    }
  }

  async viewMovement() {

    let modal = this.modalCtrl.create(ModalRestoActivityPage, { tableOpeningFamily: this.selectedMovement });
    modal.onDidDismiss(data => {
      if (data != null) {
        if (data.goToOrders == true) {
          this.nav.setRoot(OrderPage, { 'order': data.order });
        }
      }
    });
    modal.present();
  }

  viewLog() {
    let modal = this.modalCtrl.create(ModalLogPage, { 'activity': this.selectedMovement.activityLog });
    modal.onDidDismiss(data => {
    });
    modal.present();
  }


  changeResolution() {
    document.documentElement.style
      .setProperty('--dividend', this.resValue + '');
  }

  goToOrders(order){
    this.nav.push(OrderPage, {order:order});
  }
}
