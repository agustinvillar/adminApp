import { SettingProvider } from './../../providers/setting/setting';
import { PaymentOrderType } from './../../app/enums';
import { PaymentProvider } from './../../providers/payment/payment';
import { Component, HostListener } from '@angular/core';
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
import Swal from 'sweetalert2'
import { OrderProvider } from '../../providers/order/order';
import { GeneralProvider } from '../../providers/API/general/general';
import { NotificationBadgesProvider } from '../../providers/notificationBadges/notificationBadges';
import * as Enums from '../../app/enums';
import { LogProvider } from '../../providers/log/log';
import { AngularFirestore } from 'angularfire2/firestore';
import { CAN_SWITCH_TABLE } from '../../providers/constants';
import { ModalmessagesPage } from '../modalmessages/modalmessages';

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
  selectedWaiter: any;
  changeTableNum: number;
  freeTables: Array<Table> = null;
  messageBadge: number = 0;
  changedTable: boolean = false;
  timeInTable: string;
  resValue: number;
  firstInit: boolean = false;
  allBadges: any;
  selectedOrderArray: Array<Order>;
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
  selected: boolean;
  toast: Toast;
  canSwitchTables: boolean = CAN_SWITCH_TABLE;
  surcharge : number;
  public reloadTimer: any = 0;
  timerInterval;
  listenToSubscription:boolean = true;
  userTypes = Enums.userType;

  @HostListener('document:click', ['$event'])
    andClickEvent(event) {
      if (event.srcElement.classList.contains('square-container')) { this.selectTable(null); }
    }

  constructor(public nav: NavController, public tableMovementsProvider: TableMovementsProvider,
    public modalCtrl: ModalController, public events: Events, public userProvider: UserProvider,
    public storeProvider: StoreProvider, public afs: AngularFirestore,
    public bookingProvider: BookingProvider,
    public toastCtrl: ToastController, public commonCodeProvider: CommonCodeProvider,
    public orderProvider: OrderProvider,
    public loadingCtrl: LoadingController, private generalProvider: GeneralProvider,
    public menu: MenuController, public notificationBadgesProvider: NotificationBadgesProvider,
    private paymentProvider: PaymentProvider, public logProvider: LogProvider, private settingProvider : SettingProvider) {
    this.events.subscribe('badges', (allbadges) => {
      this.allBadges = allbadges;
    });
    this.allBadges = this.commonCodeProvider.getAllBadges();
    
    this.toast = this.toastCtrl.create({
      message: '¡Cambios Guardados!',
      duration: 3000,
      position: 'middle'
    });
    this.selectedTable = null;
    this.pinMenu = this.userProvider.getPinUnPin();
    this.events.subscribe("pinUnPin", value => {
      this.pinMenu = value;
    });
    this.userProvider.authenticated.subscribe(res => {
      this.user = res;
    });
    this.tablesCollectionFamily = this.tableMovementsProvider.getFamilyInitiated();
    this.storeProvider.storeSubject.subscribe((store) => {
      if (store) {
        this.store = store;
        this.getActivity();
        this.convertToStoreTables();
        this.getNewMessages();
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
            }
          }
        }
      }
    });

    this.orderProvider.tableOrdersSubject.subscribe(orders => {
      this.orders = orders;
      this.getFamilyOrders();
    });

    this.tableMovementsProvider.tableSubject.subscribe((tableOpeningFamilyArray) => {
      this.tablesCollectionFamily = tableOpeningFamilyArray;
      if (this.selectedTable && this.listenToSubscription) {
        this.checkIfMovement();
      }
    });


    // TODO report by most sale item
  }

  ionViewDidEnter() {
    this.nav.viewDidEnter.subscribe((view) => {
      document.addEventListener('visibilitychange', change => {
        if (view.instance && view.instance.constructor && view.instance.constructor.name != "CategoriesPage" && view.instance.constructor.name != "CategoryDetailPage" && view.instance.constructor.name != "ItemDetailPage") {
          if (change) {
            if (document.visibilityState === 'hidden') {
              this.setTimer();
            }
            if (document.visibilityState === 'visible') {
              if (this.reloadTimer > 60 * 100) {
                location.reload();
              }
              else {
                this.reloadTimerFunc();
              }
            }
          }
        }
      });
    })
  }

  setTimer(){
  this.timerInterval = setInterval(x => {
      this.reloadTimer += 1;
    }, 1000);
  }

  ionViewDidLeave(){
    clearInterval(this.timerInterval);
  }
  
  reloadTimerFunc(){
    this.reloadTimer = 0;
  }

  getNewMessages(){
    this.commonCodeProvider.getNewMessages(this.store.id).subscribe(m=>{
      this.messageBadge = m.length;
    })
  }
  getActivity() {
    this.paymentProvider.getBillingInfo(this.store).then(info => {
      this.numberTableOpening = info.CountTableOpening;
      this.numberTakeAway = info.CountTakeAway;
      this.numberBooking = info.CountBooking;
      this.totalFromTableOpening = info.TotalTableOpenings;
      this.totalFromTakeAway = info.TotalTakeAway;
      this.totalFromWaiterService = info.TotalTips;
      this.totalToCloseDay = info.TotalDay;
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

  convertToStoreTables() {
    let newArray = [];
    if (this.store.tables) {
      for (let table of this.store.tables) {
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
        html: '¿Estás seguro de cambiar el número de mesa?' +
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
          this.tableMovementsProvider.changeTableTransaction(date, this.store, this.changeTableNum, this.selectedTable.numberId, this.selectedMovement.id, incremental).then(res => {
            //success
            this.changeTableHappyOutcome(tables, loader);
          }, err => {
            Swal({
              type: 'error',
              title: 'Lo sentimos, no se pudo cambiar la mesa',
              showConfirmButton: true,
            });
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
      title: 'Lo sentimos, el horario ya está reservado o es muy próximo a otra reserva',
      showConfirmButton: true,
    });
  }

  changeTableHappyOutcome(tables, loader) {
    this.selectedMovement.tableNumberId = this.changeTableNum;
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
      title: 'Mesa atendida',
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
    let table = this.selectedTable;
    this.generalProvider.getServerIncremental().then(incremental => {
      if (open) {
        this.tableMovementsProvider.transactionFreeTableByNumber(this.selectedTable.numberId, true, false).then(res => {
          table.isBusy = false;
          this.selectedMovement = null;
          table.isBusy = true;
          this.listenToSubscription = true;
          this.loading.dismiss();
        }, err => {
          this.listenToSubscription = true;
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
        this.loading.dismiss();
        let toast = this.toastCtrl.create({
          message: '¡Cambios guardados!',
          duration: 3000,
          position: 'middle'
        });
        if (this.selectedMovement) {
          this.orderProvider.getFamilyOrders(this.selectedMovement);
          let book;
          if (this.selectedMovement.bookingId) book = this.bookingProvider.getBookingByIdMemory(this.selectedMovement.bookingId);
          for (let to of this.selectedMovement.tableOpenings) {
            if (!this.selectedMovement.pending && to.orders && to.orders.length > 0 && !to.paymentId) {
              let pay = this.tableMovementsProvider.calculateTotalToPay(to, book && book.cutleryPriceCharged && book.userId == to.userId);
              if (pay > 0) {
                this.payWithCash(to);
              }
            }
          }
          this.tableMovementsProvider.transactionFreeTable(this.selectedMovement, false, false).then(res => {
            this.tableMovementsProvider.closeTableOpeningTransaction(this.selectedMovement, book).then(res => {
              try {
                this.tableMovementsProvider.batchSendOrdersToServedFam(this.selectedMovement).then(() => {
                  toast.present();
                  table.isBusy = false;
                  this.selectedMovement = null;
                  this.listenToSubscription = true;
                })
              } catch (err) {
                this.listenToSubscription = true;
                this.tableMovementsProvider.rollBackcloseTableOpeningTransaction(this.selectedMovement);
              }
            });
          });
        } else {
          this.tableMovementsProvider.transactionFreeTableByNumber(this.selectedTable.numberId, false, false).then(res => {
            toast.present();
            table.isBusy = false;
            this.listenToSubscription = true;
            this.selectedMovement = null;
          });
        }
      }
    });
  }

  closeTable() {
    Swal({
      type: 'warning',
      title: '¿Desea cerrar la mesa?',
      html: 'La mesa le aparecerá cerrada al usuario y no podrá abonar por la app si tiene pagos pendientes. Confirme si se efectuará el pago en efectivo o si la mesa fue abandonada, pudiendo luego aplicar la multa correspondiente.' +
        '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsCancel" type="button" role="button"" class="customSwalBtnRed roundedButton">' + 'Mesa abandonada' + '</button>' +
        '<button id="btnGiveOptionsOk" type="button" role="button" class="customSwalBtnGreen roundedButton">' + 'Paga en efectivo' + '</button><br></div>',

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
    const total = to.totalToPayWithPropina;
    this.paymentProvider.payWithCash(to.userEmail, total, this.store.id, PaymentOrderType.TABLE_OPENING, to.id, to.propina)
      .then(paymentId => {
        this.tableMovementsProvider.updateFirebaseIdTableOpeningPayment(paymentId, this.selectedMovement.id, to.id);
        this.userProvider.getCustomer(to.userId).take(1).subscribe(cus => {
          let customer: any = cus;
          to.storeLogoImage = this.store.logoImage;
          this.paymentProvider.add(customer, to, "", null, Number(paymentId));
        });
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
    this.listenToSubscription = false;
    this.selectedMovement.pending = true;
    let flag = false;
    if (this.selectedMovement && this.selectedMovement.tableOpenings) {
      this.orderProvider.getFamilyOrders(this.selectedMovement);
      for (let mov of this.selectedMovement.tableOpenings) {
        if (mov.orders) {
          for (let order of mov.orders) {
            if (order.status != Enums.orderStatus.Cancelado) {
              flag = true;
            }
          }
        }
      }
      if (flag) {
        let book;
        if (this.selectedMovement.bookingId)  book = this.bookingProvider.getBookingByIdMemory(this.selectedMovement.bookingId);
        this.tableMovementsProvider.calculateTotalToPayFamily(this.selectedMovement, book);
        this.tableMovementsProvider.flagTableAsPending(this.selectedMovement, book).then(res => {
          this.tableMovementsProvider.addPendingTable(this.selectedMovement).then(res => {
            this.tableMovementsProvider.transactionFreeTable(this.selectedMovement, false, false).then(res => {
              this.tableMovementsProvider.batchSendOrdersToServedFam(this.selectedMovement)
              this.userProvider.batchRemoveCurrentFamilyFromUsers(this.selectedMovement);
              this.listenToSubscription = true;
              this.loading.dismiss();
            })
          }, err => {
            this.listenToSubscription = true;
            this.loading.dismiss();
          })
        })
      } else {
        this.loading.dismiss();
        this.openClose(false);
      }
    }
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

  ionViewWillLeave() {
    this.events.unsubscribe('foundNewMovement');
  }

  selectTable(table) {
    this.notificationBadgesProvider.resetBadge('tableActivity');
    this.selectedTable = table;
    this.checkIfMovement();   
  }

  checkIfMovement() {
    if (!this.selectedTable) return;
    this.searchingData = this.selectedTable.hasMovement ? true : false;
    if (this.tablesCollectionFamily && this.tablesCollectionFamily.length > 0) {
      let mov = this.tablesCollectionFamily.filter(m => m.tableNumberId == this.selectedTable.numberId && !m.closed);
      mov.sort(function(a, b) {
        if (a.openedAt < b.openedAt) { return 1; }
        if (a.openedAt > b.openedAt) { return -1; }
        return 0;
      });
      if (mov && mov[0] && !mov[0].closed) {
        this.selectedMovement = mov[0];
        this.getFamilyOrders();
        this.searchingData = false;
        if (this.selectedTable && this.selectedTable.notification) {
          return this.generalProvider.getServerIncremental().then(incremental => {
            this.storeProvider.updateTableNotification(this.store, this.selectedMovement.tableNumberId, incremental);
            this.logProvider.addError({
              newStore: this.store,
              storeId: this.store.id,
              userMail: this.userProvider.getCurrentUser().email,
              timeStamp: new Date(),
              page: 'restoactivity 466',
              time: this.generalProvider.getCalculatedTime().format('YYYY-MM-DD HH:mm'),
            });
          });
        }
        this.changeTableNum = this.selectedMovement.tableNumberId;
        var rightNow = this.generalProvider.getCalculatedTime();
        var endTime = rightNow;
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
        this.selectedMovement = null;
        if (this.selectedTable && this.selectedTable.notification) {
          return this.generalProvider.getServerIncremental().then(incremental => {
            this.storeProvider.updateTableNotification(this.store, this.selectedTable.numberId, incremental);
            this.logProvider.addError({
              newStore: this.store,
              storeId: this.store.id,
              userMail: this.userProvider.getCurrentUser().email,
              timeStamp: new Date(),
              page: 'restoactivity 493',
              time: this.generalProvider.getCalculatedTime().format('YYYY-MM-DD HH:mm'),
            });
          });
        }
        this.searchingData = false;
      }
    } else {
      this.searchingData = false;
    }
  }

  getFamilyOrders() {
    if (this.selectedMovement) {
      this.selectedOrderArray = this.orders.filter(o => {
        return o.tableOpeningFamilyId == this.selectedMovement.id;
      });
      this.orderProvider.getFamilyOrders(this.selectedMovement);
    }
  }

  async viewMovement() {
    if (this.selectedMovement && this.selectedTable && this.selectedTable.hasMovement) {
      let modal = this.modalCtrl.create(
        ModalRestoActivityPage, 
        { tableOpeningFamily: this.selectedMovement }, 
        { cssClass: 'modal-align-left' }
      );
      modal.onDidDismiss(data => {
        if (data != null) {
          if (data.goToOrders == true) {
            this.nav.setRoot(OrderPage, { 'order': data.order });
          }
        }
      });
      modal.present();
    }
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
          table.myTable = mov && mov.waiter && mov.waiter.email == this.user.email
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

  showMessages(){
    this.commonCodeProvider.getUnreadMessagesForStore(this.store.id).then(m=>{
      let messages: any = m
      messages.forEach(mess=>{
        this.commonCodeProvider.updateMessageRead(mess);
      });
    });
    this.messageBadge = 0;
    let modalMessages = this.modalCtrl.create(ModalmessagesPage, {storeId: this.store.id})
    modalMessages.present();
  }
}
