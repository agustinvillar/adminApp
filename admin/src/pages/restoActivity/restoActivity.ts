import { SettingProvider } from '../../providers/setting/setting';
import { Component, ViewChild } from '@angular/core';
import { NavController, ModalController, ToastController, Select, LoadingController ,MenuController} from 'ionic-angular';
import { TableMovementsProvider } from "../../providers/tableMovements/tableMovements";
import { Order } from "../../models/order";
import { Store } from "../../models/store";
import { TableOpening } from "../../models/tableOpening";
import { ModalRestoActivityPage } from '../modalRestoActivity/modalRestoActivity';
import { OrderPage } from '../order/order';
import { Events } from 'ionic-angular';
import { TableOpeningFamily } from '../../models/tableOpeningFamily';
import { UserProvider } from '../../providers/user/user';
import { mercadoPago } from '../../app/app.module';
import { Table } from '../../models/table';
import { CommonCodeProvider } from '../../providers/common-code/common-code';
import { StoreProvider } from '../../providers/store/store';
import { User } from '../../models/user';
import { BookingProvider } from '../../providers/booking/booking';
import * as moment from 'moment';
import { ModalLogPage } from '../modalLog/modalLog';
import { timeout } from 'rxjs/operators';
import Swal from 'sweetalert2'
import { TableProvider } from '../../providers/table/table';
import { OrderProvider } from '../../providers/order/order';
import { GeneralProvider } from '../../providers/API/general/general';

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
  storeTables: Array<Table>;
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
  hasActivity: boolean = true;

  numberTableOpening: number = 9;
  numberTakeAway: number = 2;
  numberBooking : number = 5;

  totalFromTableOpening: number = 5054;
  totalFromTakeAway: number = 405;
  totalFromWaiterService: number = 310;

  totalToCloseDay : number = this.totalFromTableOpening + this.totalFromTakeAway;

  @ViewChild('mySelect') selectRef: Select;

  constructor(public nav: NavController, public tableMovementsProvider: TableMovementsProvider,
    public modalCtrl: ModalController, public events: Events, public userProvider: UserProvider,
    public settingProvider: SettingProvider, public storeProvider: StoreProvider,
    public bookingProvider: BookingProvider,
    public toastCtrl: ToastController, public commonCodeProvider: CommonCodeProvider,
    public tableProvider: TableProvider, public orderProvider: OrderProvider,
    public loadingCtrl: LoadingController, private generalProvider: GeneralProvider,
    public menu: MenuController) {


    this.loadingOrders = true;
    this.selectedTable = null;


    this.userProvider.getCurrent().take(1).subscribe(usu => {
      this.user = usu;
    });
    this.events.subscribe('GotStore', store => {
      this.events.unsubscribe('GotStore');
      this.store = store;
      this.convertToStoreTables(store);

      if (this.store) {
        this.closedDay = this.store.availability && this.commonCodeProvider.checkIfTodayIsClosedDayCalendar(this.store);
      }
    });
    this.store = this.storeProvider.getCurrent();
    if (this.store) {
      this.tablesCollectionFamily = this.tableMovementsProvider.getFamilyInitiated();
      this.convertToStoreTables(this.store);
      this.closedDay = this.store.availability && this.commonCodeProvider.checkIfTodayIsClosedDayCalendar(this.store);
    }
    // get data from firebase
    this.events.subscribe('LoadedAllTableMovements', (tableOpeningFamilyArray) => {
      this.tablesCollectionFamily = tableOpeningFamilyArray;
      events.subscribe('foundNewMovement', (movements) => {
        this.tablesCollectionFamily = movements;
        if (this.selectedTable) {
          this.checkIfMovement();
        }
      });
      this.settingProvider.checkBillingPermission(mercadoPago.store_id);
    });
    events.subscribe('StoreUpdated', (store) => {
      this.store = store;
      this.convertToStoreTables(store);
      this.closedDay = store.availability && this.commonCodeProvider.checkIfTodayIsClosedDayCalendar(this.store);
        this.firstInit = true;
        this.freeTables = this.storeProvider.getFreeTables();
        this.userProvider.getWaiters(this.store.id).subscribe(res => {
          this.waiters = res;
        });
    });

    // TODO report by most sale item
  }

  convertToStoreTables(store){
    let newArray = [];
    if(store.tables){
      for(let table of store.tables){
        newArray.push(table);
      }
    }
    this.storeTables = newArray;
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
    let loader = this.loadingCtrl.create({
      content: 'Cambiando la mesa'
    })
    loader.present();
    if (this.changeTableNum != this.selectedTable.numberId) {
      Swal({
        type: 'info',
        title: 'Mover mesa',
        html: '¿Estás seguro de cambiar el numero de mesa?' +
          '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsAccept" type="button" role="button"" class="customSwalBtnRed">' + 'Aceptar' + '</button>' +
          '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsCancel" type="button" role="button"" class="customSwalBtnGreen">' + 'Cancelar' + '</button>',
        showCancelButton: false,
        showConfirmButton: false,
      });
      let btn = document.getElementById("btnGiveOptionsAccept");
      btn.addEventListener("click", (e: Event) => {
        this.generalProvider.getServerIncremental().then(incremental => {
          let date = moment(this.selectedMovement.openedAt, "DD-MM-YYYY HH:mm:ss");
          let day = date.date();
          let month = date.month() + 1;
          let tables = this.storeProvider.getTables();
          if (tables[this.changeTableNum - 1].capacity != tables[this.selectedTable.numberId - 1].capacity && this.store.softIntegration) {
            this.bookingProvider.getBookingCalendarForDay(this.store.id, day, month, tables[this.changeTableNum - 1].capacity).take(1).subscribe(cal => {
              this.bookingProvider.getNextDayCalendar(cal[0]).take(1).subscribe(cal2 => {
                let fits = this.bookingProvider.getIfTimeFits(this.store, date.format("HH:mm"), cal[0], cal2[0], false, true);
                this.bookingProvider.getBookingCalendarForDay(this.store.id, day, month, tables[this.selectedTable.numberId - 1].capacity).take(1).subscribe(cal3 => {
                  this.bookingProvider.getNextDayCalendar(cal3[0]).take(1).subscribe(cal4 => {
                    if (cal3[0] && cal4[0] && cal3[0].intervals && cal4[0].intervals) {
                      if (this.bookingProvider.getTimeFitsSplit()) {
                        this.bookingProvider.bookingTransactionSingle(this.store, date.format("HH:mm"), cal[0].id, cal[0], cal2[0], false, true).then(res => {
                          let miss = this.bookingProvider.getMissing();
                          this.bookingProvider.bookingTransactionSingle(this.store, "00:00", cal2[0].id, cal[0], cal2[0], false, true).then(res => {
                            this.commonCodeProvider.occuppyTransaction(this.store, this.changeTableNum, this.selectedMovement.tableNumberId, true, incremental).then(res => {
                              //TODO HAPPY CAMBIE LAS MESAS 
                              this.bookingProvider.bookingTransactionSingle(this.store, date.format("HH:mm"), cal3[0].id, cal3[0], cal4[0], false, false);
                              this.bookingProvider.bookingTransactionSingle(this.store, "00:00", cal4[0].id, cal3[0], cal4[0], miss, false);
                              this.changeTableHappyOutcome(tables, loader);
                            }, err => {
                              //HACER ROLLBACK COMPLETO
                              loader.dismiss();
                              let miss = this.bookingProvider.getMissing();
                              this.bookingProvider.bookingTransactionSingle(this.store, date.format("HH:mm"), cal[0].id, cal[0], cal2[0], false, false);
                              this.bookingProvider.bookingTransactionSingle(this.store, "00:00", cal2[0].id, cal[0], cal2[0], miss, false);
                            });
                          },
                            err => {
                              //HACER ROLLBACK
                              loader.dismiss();
                              this.bookingProvider.bookingTransactionSingle(this.store, date.format("HH:mm"), cal[0].id, cal[0], cal2[0], false, false);
                              if (err == "reservado") {
                                this.errorReserved(loader);
                              }
                              console.error(err)
                            });
                        },
                          err => {
                            loader.dismiss();
                            if (err == "reservado") {
                              this.errorReserved(loader);
                            }
                            console.error(err)
                          });
                      } else {
                        //WHEN TIME IS NOT SPLIT
                        this.bookingProvider.bookingTransactionSingle(this.store, date.format("HH:mm"), cal[0].id, cal[0], cal2[0], false, true).then(res => {
                          let miss = this.bookingProvider.getMissing();
                          this.bookingProvider.bookingTransactionSingle(this.store, "00:00", cal2[0].id, cal[0], cal2[0], false, true).then(res => {
                            this.commonCodeProvider.occuppyTransaction(this.store, this.changeTableNum, this.selectedMovement.tableNumberId, true, incremental).then(res => {
                              //TODO HAPPY CAMBIE LAS MESAS 
                              this.bookingProvider.bookingTransactionSingle(this.store, date.format("HH:mm"), cal3[0].id, cal3[0], cal4[0], false, false);
                              this.changeTableHappyOutcome(tables, loader);
                            }, err => {
                              loader.dismiss();
                              //HACER ROLLBACK COMPLETO
                              let miss = this.bookingProvider.getMissing();
                              this.bookingProvider.bookingTransactionSingle(this.store, date.format("HH:mm"), cal[0].id, cal[0], cal2[0], false, false);
                              this.bookingProvider.bookingTransactionSingle(this.store, "00:00", cal2[0].id, cal[0], cal2[0], miss, false);
                            });
                          },
                            err => {
                              //HACER ROLLBACK
                              loader.dismiss();
                              this.bookingProvider.bookingTransactionSingle(this.store, date.format("HH:mm"), cal[0].id, cal[0], cal2[0], false, false);
                              if (err == "reservado") {
                                this.errorReserved(loader);
                              }
                              console.error(err)
                            });
                        },
                          err => {
                            loader.dismiss();
                            if (err == "reservado") {
                              this.errorReserved(loader);
                            }
                            console.error(err)
                          });
                      }
                    }
                  });
                });
              });
            });
          } else {
            //WHEN THERES NO NEED TO CHANGE TABLE CAPACITY 
            this.commonCodeProvider.occuppyTransaction(this.store, this.changeTableNum, this.selectedMovement.tableNumberId, true, incremental).then(res => {
              this.changeTableHappyOutcome(tables, loader);
            });
          }
          Swal.close();
        });
      });
      let btn2 = document.getElementById('btnGiveOptionsCancel');
      btn2.addEventListener("click", (e: Event) => {
        Swal.close();
      })
    }
  }

  errorReserved(loader) {
    Swal({
      type: 'error',
      title: 'Lo sentimos, el horario ya fue reservado o es muy proximo a otra reserva',
      showConfirmButton: true,
    });
  }

  changeTableHappyOutcome(tables, loader) {
    this.selectedMovement.tableNumberId = this.changeTableNum;
    this.tableMovementsProvider.changeTable(this.selectedMovement);
    this.tableMovementsProvider.changeTableNumberInFamily(this.selectedMovement);
    this.freeTables = this.storeProvider.getFreeTables();
    this.selectedTable = tables[this.changeTableNum - 1];
    loader.dismiss();
    let toast = this.toastCtrl.create({
      message: 'Cambios Guardados!',
      duration: 3000,
      position: 'middle'
    });
    toast.present();
    this.changedTable = true;
  }

  sendWaiter() {
    this.selectedMovement.waiterNeeded = false;
    this.tableMovementsProvider.sendWaiter(this.selectedMovement);
    Swal({
      type: 'info',
      title: 'Mesa Atendida',
      html: 'Mozo enviado a mesa' +
        '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsAccept" type="button" role="button"" class="customSwalBtnRed">' + 'Aceptar' + '</button>',
      showCancelButton: false,
      showConfirmButton: false,
    });
    let btn3 = document.getElementById("btnGiveOptionsAccept");
    btn3.addEventListener("click", (e: Event) => {
      Swal.close();
    });
  }
  openClose(open) {
    let loadCont = "Ocupando la mesa";
    if (open) {
      loadCont = "liberando la mesa";
    }
    let loader = this.loadingCtrl.create({
      content: loadCont,
    })
    loader.present();
    let date = moment(moment(), 'YYYY-MM-DD HH:mm');
    let day = date.date();
    let month = date.month() + 1;
    let table = this.selectedTable;
    let time = moment(date, "HH:mm").format('HH:mm');
    this.generalProvider.getServerIncremental().then(incremental => {
      if (this.store.softIntegration) {
        this.bookingProvider.getBookingCalendarForDay(this.store.id, day, month, table.capacity).take(1).subscribe(cal => {
          this.bookingProvider.getNextDayCalendar(cal[0]).take(1).subscribe(cal2 => {
            if (this.bookingProvider.getIfTimeFits(this.store, time, cal[0], cal2[0], false, !open)) {
              if (this.bookingProvider.getTimeFitsSplit()) {
                this.bookingProvider.bookingTransactionSingle(this.store, time, cal[0].id, cal[0], cal2[0], false, !open).then(res => {
                  let miss = this.bookingProvider.getMissing();
                  this.bookingProvider.bookingTransactionSingle(this.store, time, cal2[0].id, cal[0], cal2[0], miss, !open).then(res => {
                    this.commonCodeProvider.occuppyTransaction(this.store, table.numberId, null, !open, incremental).then(res => {
                      //TODO HAPPY
                      // SI ESTOY FORZANDO A CERRAR LA MESA LA CIERRO AQUI
                      if (open && this.selectedMovement) {
                        for (let to of this.selectedMovement.tableOpeningsDetails) {
                          this.cancelPendingOrders(to);
                          this.tableMovementsProvider.closeTableOpening(to, this.store, this.selectedMovement);
                        }
                      }
                      loader.dismiss();
                      let toast = this.toastCtrl.create({
                        message: 'Cambios Guardados!',
                        duration: 3000,
                        position: 'middle'
                      });
                      toast.present();
                      table.isBusy = !open;
                    }, err => {
                      //HACER FULL ROLLBACK
                      this.bookingProvider.bookingTransactionSingle(this.store, time, cal[0].id, cal[0], cal2[0], false, open);
                      this.bookingProvider.bookingTransactionSingle(this.store, time, cal2[0].id, cal[0], cal2[0], miss, open).then(() => {
                        loader.dismiss();
                      });
                    });
                  });
                },
                  err => {
                    //HACER PARTIAL ROLLBACK
                    this.bookingProvider.bookingTransactionSingle(this.store, time, cal[0].id, cal[0], cal2[0], false, open);
                    loader.dismiss();
                    if (err == "reservado") {
                      Swal({
                        type: 'error',
                        title: 'Mesa Ocupada',
                        html: 'Hay una reserva para esta mesa, no puede ocuparla' +
                          '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsAccept" type="button" role="button"" class="customSwalBtnRed">' + 'Aceptar' + '</button>',
                        showCancelButton: false,
                        showConfirmButton: false,
                      });
                      let btn3 = document.getElementById("btnGiveOptionsAccept");
                      btn3.addEventListener("click", (e: Event) => {
                        Swal.close();
                      });
                    }
                    console.error(err)
                  });
              } else {
                //TIME IS NOT SPLIT
                this.bookingProvider.bookingTransactionSingle(this.store, time, cal[0].id, cal[0], cal2[0], false, !open).then(res => {
                  this.commonCodeProvider.occuppyTransaction(this.store, table.numberId, null, !open, incremental).then(res => {
                    loader.dismiss();
                    let toast = this.toastCtrl.create({
                      message: 'Cambios Guardados!',
                      duration: 3000,
                      position: 'middle'
                    });
                    if (open && this.selectedMovement) {
                      for (let to of this.selectedMovement.tableOpeningsDetails) {
                        this.cancelPendingOrders(to);
                        this.tableMovementsProvider.closeTableOpening(to, this.store, this.selectedMovement);
                      }
                    }
                    toast.present();
                    table.isBusy = !open;
                  });
                }, err => {
                  loader.dismiss();
                  Swal({
                    type: 'error',
                    title: 'Mesa Ocupada',
                    html: 'Hay una reserva para esta mesa, no puede ocuparla' +
                      '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsAccept" type="button" role="button"" class="customSwalBtnRed">' + 'Aceptar' + '</button>',
                    showCancelButton: false,
                    showConfirmButton: false,
                  });
                  let btn3 = document.getElementById("btnGiveOptionsAccept");
                  btn3.addEventListener("click", (e: Event) => {
                    Swal.close();
                  });
                });
              }
            } else {
              loader.dismiss();
              Swal({
                type: 'error',
                title: 'Mesa Ocupada',
                html: 'Hay una reserva para esta mesa, no puede ocuparla' +
                  '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsAccept" type="button" role="button"" class="customSwalBtnRed">' + 'Aceptar' + '</button>',
                showCancelButton: false,
                showConfirmButton: false,
              });
              let btn3 = document.getElementById("btnGiveOptionsAccept");
              btn3.addEventListener("click", (e: Event) => {
                Swal.close();
              });
            }
          });
        });
      } else {
        this.commonCodeProvider.occuppyTransaction(this.store, table.numberId, null, !open, incremental).then(res => {
          loader.dismiss();
          let toast = this.toastCtrl.create({
            message: 'Cambios Guardados!',
            duration: 3000,
            position: 'middle'
          });
          if (open && this.selectedMovement) {
            for (let to of this.selectedMovement.tableOpeningsDetails) {
              this.cancelPendingOrders(to);
              this.tableMovementsProvider.closeTableOpening(to, this.store, this.selectedMovement);
            }
          }
          toast.present();
          table.isBusy = !open;
        });
      }
    });
  }

  cancelPendingOrders(to) {
    to.orders = [];
    //  this.orderProvider.getOrdersForTable(this.tableOpened).then(res => {

    //  });
    for (let order of to.orders) {
      if (order.status != "servido") {
        this.generalProvider.getServerIncremental().then(inc => {
          to.totalToPay -= order.total;
          this.orderProvider.updateStatus(order.id, "cancelado", inc);
        });
      }
    }
  }

  closeTable() {
    Swal({
      type: 'warning',
      title: 'Desea Cerrar la mesa',
      html: 'La mesa le aparecera cerrada al usuario y no podra abonar por la app si tiene pagos pendientes. Declare si se efectuara el pago en efectivo o si la mesa fue abandonada para luego poder evaluar una irregularidad en la pestania mesas pendientes' +
        '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsCancel" type="button" role="button"" class="customSwalBtnRed roundedButton">' + 'Mesa Abandonada' + '</button>' +
        '<button id="btnGiveOptionsOk" type="button" role="button" class="customSwalBtnGreen roundedButton">' + 'Paga en efectivo/No hubo consumo' + '</button><br></div>',

      showCancelButton: false,
      showConfirmButton: false,
    });
    let btn = document.getElementById("btnGiveOptionsOk");
    btn.addEventListener("click", (e: Event) => {
      //CLOSE TABLE AND CLOSE TABLE OPENING
      this.openClose(true);
      //LOG THAT THERE WAS A PAYMENT 
      Swal.close();

    });
    let btn2 = document.getElementById("btnGiveOptionsCancel");
    btn2.addEventListener("click", (e: Event) => {
      Swal.close();
      //SEND TABLE TO PENDING TABLES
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
    if(!(this.selectedMovement && this.selectedMovement.tableOpeningsDetails && this.selectedMovement.tableOpeningsDetails.length>0)){
      this.loadingOrders = true;
    }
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
      return this.generalProvider.getServerIncremental().then(incremental => {
        if (mov && mov[0] && !mov[0].closed) {
          this.selectedMovement = mov[0];
          this.freeTables = this.storeProvider.getFreeTables();
          this.tableMovementsProvider.getTableMovementsFromFamily(this.selectedMovement);
          console.log(this.selectedTable);
          if (this.selectedTable.notification) {
            this.storeProvider.updateTableNotification(this.store, this.selectedMovement.tableNumberId, incremental);
            console.log("my store when update", this.store);
          }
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
          var rightNow = moment(moment(), 'YYYY-MM-DD HH:mm');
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
          if (this.selectedTable.notification) {
            this.storeProvider.updateTableNotification(this.store, this.selectedMovement.tableNumberId, incremental);
          }
          this.selectedMovement = null;
        }
      });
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

  goToOrders(order) {
    this.nav.push(OrderPage, { order: order });
  }

  openMenu(){
    this.menu.open();
  }
}
