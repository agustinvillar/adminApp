import { PaymentProvider } from './../../providers/payment/payment';
import { Component, ViewChild } from '@angular/core';
import { NavController, ModalController, ToastController, Select, LoadingController, MenuController, Toast, Loading } from 'ionic-angular';
import { TableMovementsProvider } from "../../providers/tableMovements/tableMovements";
import { Order } from "../../models/order";
import { Store } from "../../models/store";
import { TableOpening } from "../../models/tableOpening";
import { ModalRestoActivityPage } from '../modalRestoActivity/modalRestoActivity';
import { OrderPage } from '../order/order';
import { Events } from 'ionic-angular';
import { TableOpeningFamily } from '../../models/tableOpeningFamily';
import { UserProvider } from '../../providers/user/user';
import { Table } from '../../models/table';
import { CommonCodeProvider } from '../../providers/common-code/common-code';
import { StoreProvider } from '../../providers/store/store';
import { User } from '../../models/user';
import { BookingProvider } from '../../providers/booking/booking';
import * as moment from 'moment';
import { ModalLogPage } from '../modalLog/modalLog';
import { timeout } from 'rxjs/operators';
import Swal from 'sweetalert2'
import { OrderProvider } from '../../providers/order/order';
import { GeneralProvider } from '../../providers/API/general/general';
import { NotificationBadgesProvider } from '../../providers/notificationBadges/notificationBadges';
import * as Enums from '../../app/enums';
import { LogProvider } from '../../providers/log/log';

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
  allBadges: any;
  selectedOrderArray: Array<Order>;
  closedDay: boolean;
  searchingData: boolean;
  hasActivity: boolean = true;

  numberTableOpening: number = -1;
  numberTakeAway: number = -1;
  numberBooking: number = -1;

  totalFromTableOpening: number = -1;
  totalFromTakeAway: number = -1;
  totalFromWaiterService: number = -1;
  totalToCloseDay: number = -1;
  loadingTotals: boolean = true;
  loading: Loading;
  pinMenu: boolean;
  selectedByWaiter: boolean;
  selected: boolean;
  toast: Toast;

  @ViewChild('mySelect') selectRef: Select;

  constructor(public nav: NavController, public tableMovementsProvider: TableMovementsProvider,
    public modalCtrl: ModalController, public events: Events, public userProvider: UserProvider,
    public storeProvider: StoreProvider,
    public bookingProvider: BookingProvider,
    public toastCtrl: ToastController, public commonCodeProvider: CommonCodeProvider,
    public orderProvider: OrderProvider,
    public loadingCtrl: LoadingController, private generalProvider: GeneralProvider,
    public menu: MenuController, public notificationBadgesProvider: NotificationBadgesProvider,
    private paymentProvider: PaymentProvider, public logProvider: LogProvider) {
    this.events.subscribe('badges', (allbadges) => {
      this.allBadges = allbadges;
    });
    this.toast = this.toastCtrl.create({
      message: 'Cambios Guardados!',
      duration: 3000,
      position: 'middle'
    });

    this.loadingOrders = true;
    this.selectedTable = null;
    this.pinMenu = this.userProvider.getPinUnPin();
    this.events.subscribe("pinUnPin", value => {
      this.pinMenu = value;
    });
    this.userProvider.getCurrent().take(1).subscribe(usu => {
      this.user = usu;
    });

    this.storeProvider.storeSubject.subscribe((store) => {
      if (store) {
        this.store = store;
        this.getActivity(store);
        this.convertToStoreTables(store);
        console.log(this.storeTables);
        this.closedDay = store.availability && this.commonCodeProvider.checkIfTodayIsClosedDayCalendar(this.store);
        this.firstInit = true;
        this.freeTables = this.storeProvider.getFreeTables();
        if (this.selectedTable) {
          let filter = this.storeTables.filter(table => {
            return table.numberId == this.selectedTable.numberId;
          })
          if (filter && filter[0]) {
            this.selectedTable = filter[0];
            if (!this.selectedTable.hasMovement) {
              this.searchingData = false;
              this.selectedMovement = null;
            }
          }
        }
        this.userProvider.getWaiters(this.store.id).subscribe(res => {
          this.waiters = res;
        });
        this.getWaiters();
      }
    });

    // get data from firebase
    this.tableMovementsProvider.tableSubject.subscribe((tableOpeningFamilyArray) => {
      this.tablesCollectionFamily = tableOpeningFamilyArray;
      if (this.selectedTable) {
        this.checkIfMovement();
      }
      this.getWaiters();
    })


    // TODO report by most sale item
  }

  getActivity(store: Store) {
    this.paymentProvider.getBillingInfo(store).then(info => {
      this.numberTableOpening = info.CountTableOpening;
      this.numberTakeAway = info.CountTakeAway;
      this.numberBooking = info.CountBooking;
      this.totalFromTableOpening = info.TotalTableOpenings;
      this.totalFromTakeAway = info.TotalTakeAway;
      this.totalFromWaiterService = info.TotalTips;
      this.totalToCloseDay = this.totalFromTableOpening + this.totalFromTakeAway;
      this.loadingTotals = false;
    }).catch(error => {
      this.logProvider.logErrors({
        error: JSON.stringify(error),
        function: 'BillingInfo',
        module: 'adminApp',
        page: 'Resto Activity',
        userId: this.user.id
      });
    });
  }

  convertToStoreTables(store) {
    let newArray = [];
    if (store.tables) {
      for (let table of store.tables) {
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
          let tables = this.storeProvider.getTables();
          this.bookingProvider.changeTableTransaction(date, this.store, this.changeTableNum, this.selectedTable.numberId, incremental).then(res => {
            //success
            this.changeTableHappyOutcome(tables, loader);
            console.log("exito");
          }, err => {

            console.log("fail");
            loader.dismiss();
          });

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
    this.toast.present();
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
    let loadCont = "Liberando la mesa";
    if (open) {
      loadCont = "Ocupando la mesa";
    }
    this.loading = this.loadingCtrl.create({
      content: loadCont,
    });
    this.loading.present();
    let date = moment(moment(), 'YYYY-MM-DD HH:mm');
    let day = date.date();
    let month = date.month() + 1;
    let table = this.selectedTable;
    let time = moment(date, "HH:mm").format('HH:mm');
    this.generalProvider.getServerIncremental().then(incremental => {
      if (open) {
        this.storeProvider.tableBusyTransactionTrasaction(this.store, table.numberId, open).then(res => {
          this.loading.dismiss();
          this.toast.present();
          table.isBusy = true;
        }, err => {
          this.loading.dismiss();
          Swal({
            type: 'error',
            title: 'No se pudo ocupar la mesa',
            html: '' +
              '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsAccept" type="button" role="button"" class="customSwalBtnRed">' + 'Aceptar' + '</button>',
            showCancelButton: false,
            showConfirmButton: false,
          });
          let btn3 = document.getElementById("btnGiveOptionsAccept");
          btn3.addEventListener("click", (e: Event) => {
            Swal.close();
          });
        });
      } else {
        let day = null;
        if (this.selectedMovement != null) {
          day = moment(this.selectedMovement.openedAt, "DD-MM-YYYY HH:mm").format('YYYY-MM-DD HH:mm')
        }
        this.storeProvider.tableBusyTransactionTrasaction(this.store, table.numberId, open).then(res => {
          this.loading.dismiss();
          let toast = this.toastCtrl.create({
            message: 'Cambios Guardados!',
            duration: 3000,
            position: 'middle'
          });
          if (this.selectedMovement) {
            for (let to of this.selectedMovement.tableOpeningsDetails) {
              this.cancelPendingOrdersPayWithCash(to);
              if (!this.selectedMovement.pending) {
                this.payWithCash(to);
              }
              this.tableMovementsProvider.closeTableOpening(to, this.store, this.selectedMovement, incremental);
            }
          }
          toast.present();
          table.isBusy = false;
          this.selectedMovement = null;
        }, err => {
          this.loading.dismiss();
          Swal({
            type: 'error',
            title: 'No se pudo liberar la mesa',
            html: '' +
              '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsAccept" type="button" role="button"" class="customSwalBtnRed">' + 'Aceptar' + '</button>',
            showCancelButton: false,
            showConfirmButton: false,
          });
          let btn3 = document.getElementById("btnGiveOptionsAccept");
          btn3.addEventListener("click", (e: Event) => {
            Swal.close();
          });
        })
      }
    });
  }

  cancelPendingOrdersPayWithCash(to: TableOpening) {
    to.totalToPay = 0;
    this.generalProvider.getServerIncremental().then(inc => {
      for (let order of to.orders) {
        if (order.status == Enums.orderStatus.Servido || order.status == Enums.orderStatus.Preparando) {
          to.totalToPay += order.total;
          if (order.status == Enums.orderStatus.Preparando) {
            this.orderProvider.updateStatusCancel(order, Enums.orderStatus.Cancelado, inc, order.userId, null, Enums.cancelSource.system);
          }
        } else if (order.status == Enums.orderStatus.Pendiente) {
          this.orderProvider.updateStatusCancel(order, Enums.orderStatus.Cancelado, inc, order.userId, null, Enums.cancelSource.pending);
        }
      }
    });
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
      this.openClose(false);
      Swal.close();
    });
    let btn2 = document.getElementById("btnGiveOptionsCancel");
    btn2.addEventListener("click", (e: Event) => {
      this.loading = this.loadingCtrl.create({
        content: "Moviendo mesa a pendientes",
      });
      this.loading.present();
      this.sendToPending();
      Swal.close();
    });
  }

  payWithCash(to: TableOpening) {
    this.paymentProvider.payWithCash(this.user.email, to.totalToPay, this.store.id, 1, 0)
      .then(paymentId => {
        this.paymentProvider.updateFirebaseIdPayment(to.id, paymentId);
      }).catch(e => {
        const error = {
          error: JSON.stringify(e),
          userId: this.user.email,
          page: "CloseTableCheckoutPage",
          function: "payWithCash L101",
          module: "adminApp",
        }
        this.logProvider.addError(error)
        this.logProvider.logErrors(error);
        this.logProvider.sendErrorViaEmail(error);
      });
  }

  sendToPending() {
    this.selectedMovement.pending = true;
    this.tableMovementsProvider.getTableMovementsFromFamily(this.selectedMovement).then(res => {
      let family: any = res;
      if (family && family.tableOpeningsDetails) {
        for (let mov of family.tableOpeningsDetails) {
          if (mov.orders) {
            for (let order of mov.orders) {
              if (order.status == 'servido' || order.status == 'preparando') {
                this.storeProvider.addPendingTable(this.store, this.selectedMovement).then(res => {
                  this.tableMovementsProvider.updatePending(this.selectedMovement).then(res => {
                    this.loading.dismiss();
                    this.openClose(false);
                  })
                });
              }
            }
          }
        }
        this.loading.dismiss();
        this.openClose(false);
      }
    });
  }

  takeTable() {
    this.selectedMovement.waiter = this.user;
    this.selectedMovement.waiter.waiterSelectedTable = true;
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
    this.notificationBadgesProvider.resetBadge('tableActivity');
    if (!(this.selectedMovement && this.selectedMovement.tableOpeningsDetails && this.selectedMovement.tableOpeningsDetails.length > 0)) {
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
    this.searchingData = this.selectedTable.hasMovement ? true : false;
    if (this.tablesCollectionFamily && this.tablesCollectionFamily.length > 0) {
      return this.generalProvider.getServerIncremental().then(incremental => {
        let mov = this.tablesCollectionFamily.filter(m => m.tableNumberId == this.selectedTable.numberId && !m.closed);
        mov.sort(function (a, b) {
          if (a.openedAt < b.openedAt) { return 1; }
          if (a.openedAt > b.openedAt) { return -1; }
          return 0;
        });
        if (mov && mov[0] && !mov[0].closed) {
          this.selectedMovement = mov[0];
          this.searchingData = false;
          this.freeTables = this.storeProvider.getFreeTables();
          this.tableMovementsProvider.getTableMovementsFromFamily(this.selectedMovement).then(family => {
            this.selectedMovement = family;
            if (this.selectedMovement.waiter) {
              this.selectedByWaiter = this.selectedMovement.waiter.waiterSelectedTable;
            }
            this.searchingData = false;
            this.calculateTotalOrders();
            this.loadingOrders = false;
            if (this.selectedMovement && this.selectedTable && this.selectedMovement.tableNumberId != this.selectedTable.numberId) {
              this.checkIfMovement();
            }
          });
          if (this.selectedTable && this.selectedTable.notification) {
            this.storeProvider.updateTableNotification(this.store, this.selectedMovement.tableNumberId, incremental);
          }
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
          var startedAt = moment(this.selectedMovement.openedAt, "YYYY-MM-DD HH:mm:ss");
          var differenceInHours = Math.floor((endTime.diff(startedAt, 'minutes', true) / 60));
          var differenceInMinutes = (endTime.diff(startedAt, 'minutes', true) % 60).toFixed();
          if (Number(differenceInMinutes) < 10) {
            differenceInMinutes = "0" + differenceInMinutes;
          }
          this.timeInTable = differenceInHours + ":" + differenceInMinutes;
        } else {
          if (this.selectedTable && this.selectedTable.notification) {
            this.storeProvider.updateTableNotification(this.store, this.selectedTable.numberId, incremental);
          }
          this.selectedMovement = null;
          this.searchingData = false;
        }
      });
    } else {
      this.searchingData = false;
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

  openMenu() {
    this.menu.open();
  }

  getWaiters() {
    if (this.storeTables) {
      this.storeTables.forEach(table => {
        if (table && table.hasMovement && table.hasWaiter) {
          let mov = this.getTableMovementForTable(table.numberId);
          table.myTable = mov && mov.waiter.email == this.user.email
        }
      });
    }
  }

  getTableMovementForTable(numberId) {
    let movementRet;
    this.tablesCollectionFamily.forEach(movement => {
      if (movement && movement.tableNumberId == numberId)
        movementRet = movement;
    })
    return movementRet;
  }
}
