import { Component, ElementRef, ViewChild } from '@angular/core';
import { StatusBar } from '@ionic-native/status-bar';
// import providers
import { AngularFireAuth } from 'angularfire2/auth/auth';
import {
  App,
  Events,
  LoadingController,
  MenuController,
  Modal,
  ModalController,
  Platform,
  ToastController,
} from 'ionic-angular';
import moment from 'moment';
import { Subscription } from 'rxjs';
import { BehaviorSubject } from 'rxjs/BehaviorSubject';
import Swal from 'sweetalert2';
import * as Enums from '../app/enums';
import { Bookings } from '../models/bookings';
import { Print } from '../models/print';
import { Store } from '../models/store';
import { TableOpening } from '../models/tableOpening';
import { TableOpeningFamily } from '../models/tableOpeningFamily';
import { TakeAwayOpening } from '../models/takeAwayOpening';
// import models
import { User } from '../models/user';
import { BookingPage } from '../pages/booking/booking';
import { CategoriesPage } from '../pages/categories/categories';
import { CategoriesAdminPage } from '../pages/categoriesAdmin/categoriesAdmin';
import { ConnectionLostPage } from '../pages/connection-lost/connection-lost';
import { ExtraPage } from '../pages/extra/extra';
import { GiftsPage } from '../pages/gifts/gifts';
import { HomePage } from '../pages/home/home';
import { LoginPage } from '../pages/login/login';
import { MarketDetailsPage } from '../pages/market-details/market-details';
import { MarketFinancesPage } from '../pages/market-finances/market-finances';
import { MenuCreationPage } from '../pages/menu-creation/menu-creation';
import { ModalFamilyConfirmationPage } from '../pages/modal-family-confirmation/modal-family-confirmation';
import { OrderPage } from '../pages/order/order';
import { PendingTablesPage } from '../pages/pendingTables/pendingTables';
import { RestoActivityPage } from '../pages/restoActivity/restoActivity';
import { SectorsPage } from '../pages/sectors/sectors';
import { SettingPage } from '../pages/setting/setting';
import { SuperLoginPage } from '../pages/superLogin/superLogin';
import { TablesPage } from '../pages/tables/tables';
import { WaitersPage } from '../pages/waiters/waiters';
import { GeneralProvider } from '../providers/API/general/general';
import { BatchesProvider } from '../providers/batches/batches';
import { BookingProvider } from '../providers/booking/booking';
import { CommonCodeProvider } from '../providers/common-code/common-code';
import {
  AUTH_ERROR_NO_PERMISSION,
  DEPLOY_VERSION,
  PAGE_ICON,
  SECONDS_TO_CLOSE_NOTIFICATION,
  TAKE_AWAY_SOUND_TIME,
} from '../providers/constants';
import { IntervalsProvider } from '../providers/intervals/intervals';
import { NotificationProvider } from '../providers/notification/notification';
import { NotificationBadgesProvider } from '../providers/notificationBadges/notificationBadges';
import { OrderProvider } from '../providers/order/order';
import { PaymentProvider } from '../providers/payment/payment';
import { PrintProvider } from '../providers/print/print';
import { SettingProvider } from '../providers/setting/setting';
import { SoundsProvider } from '../providers/sounds/sounds';
import { StoreProvider } from '../providers/store/store';
import { TableMovementsProvider } from '../providers/tableMovements/tableMovements';
import { UserProvider } from '../providers/user/user';
// import pages
import { RefundsPage } from './../pages/refunds/refunds';
import { SearchPage } from './../pages/search/search';
import { AdminOrderPage } from '../pages/adminOrder/adminOrder';
import { PayMethodsPage } from '../pages/pay-methods/pay-methods';
import { ModalOpenCashRegisterPage } from '../pages/modal-open-cash-register/modal-open-cash-register';
import { CashRegisterPage } from '../pages/cash-register/cash-register';


declare var html2canvas: any;
// end import pages

@Component({
  templateUrl: 'app.html',
  queries: {
    nav: new ViewChild('content'),
  },
})
export class MyApp {
  @ViewChild('html2canvas') html2canvas: ElementRef;

  public firstLoad: boolean;
  public rootPage: any;
  public nav: any;
  public deployVersion: string;
  name: string = 'Administración';
  shownGroup = null;
  allBadges: number;
  mozoStore: any;
  databononac: string;
  bookNonAc: Array<Bookings>;
  booking: Array<Bookings>;
  takeAway: Array<TakeAwayOpening>;
  data: string;
  databo: string;
  submenus: Array<{ title: string; icon: any; count: number; component: any }>;
  authenticated = new BehaviorSubject(null);
  public notiSubcriber: any;
  public user: User;
  tableCollection: Array<TableOpeningFamily>;
  superUs: string = 'Seleccione Resto';
  public resto: any;
  public restaurant: Store;
  public timerCount = SECONDS_TO_CLOSE_NOTIFICATION;
  public pendingConfirmation: Array<TableOpening>;
  public modalInProcess: boolean = false;
  private modal: Modal;
  private connected = true;
  private pageBeforeConnectionLost;
  private confirmationCashOpenings;
  private closedTables;
  private paramsBeforeConnectionLost;
  private pinUpMenuState: boolean;
  private homePage: any;
  private isSuperUser: boolean;
  public takeAwayPendingOrders;
  daysLog: boolean;
  restoLog: boolean;
  public pageActivity = {
    title: 'Actividad del Lugar',
    icon: PAGE_ICON,
    count: 0,
    component: RestoActivityPage,
  };
  public pageBook = {
    title: 'Reservas',
    icon: PAGE_ICON,
    count: 0,
    component: BookingPage,
  };
  public pageOrder = {
    title: 'Órdenes online',
    icon: PAGE_ICON,
    count: 0,
    component: OrderPage,
  };
  public pageAdminOrder = {
    title: 'Pedidos',
    icon: PAGE_ICON,
    count: 0,
    component: AdminOrderPage
  };
  public pageCashRegister = {
    title: 'Cajas',
    icon: PAGE_ICON,
    count: 0,
    component: CashRegisterPage
  }
  public pageSearch = {
    title: 'Histórico de Mesas',
    icon: PAGE_ICON,
    count: 0,
    component: SearchPage,
  };
  public pageFinances = {
    title: 'Finanzas',
    icon: PAGE_ICON,
    count: 0,
    component: HomePage,
  };
  public pageMorose = {
    title: 'Mesas Morosas',
    icon: PAGE_ICON,
    count: 0,
    component: PendingTablesPage,
  };
  public pageSettings = {
    title: 'Ajustes del Lugar',
    icon: PAGE_ICON,
    count: 0,
    component: SettingPage,
  };
  public pageRefunds = {
    title: 'Pagos y reembolsos',
    icon: PAGE_ICON,
    count: 0,
    component: RefundsPage,
  };
  public pageMarketDetails = {
    title: 'Detalle de mercado',
    icon: PAGE_ICON,
    count: 0,
    component: MarketDetailsPage,
  };
  public pageMarketFinances = {
    title: 'Finanzas',
    icon: PAGE_ICON,
    count: 0,
    component: MarketFinancesPage,
  };
  public pageSubMenu = {
    title: 'Platos',
    icon: PAGE_ICON,
    count: 0,
    component: CategoriesPage,
  };
  public pageSubTables = {
    title: 'Mesas',
    icon: PAGE_ICON,
    count: 0,
    component: TablesPage,
  };
  public pageSubCategories = {
    title: 'Categorías',
    icon: PAGE_ICON,
    count: 0,
    component: CategoriesAdminPage,
  };
  public pageSubExtras = {
    title: 'Extras',
    icon: PAGE_ICON,
    count: 0,
    component: ExtraPage,
  };
  public pageSubUsers = {
    title: 'Gestión de Usuarios',
    icon: PAGE_ICON,
    count: 0,
    component: WaitersPage,
  };
  public pageSubSectors = {
    title: 'Sistema de Impresión',
    icon: PAGE_ICON,
    count: 0,
    component: SectorsPage,
  };
  public pageSubMenuCreator = {
    title: 'Creador de Menu',
    icon: PAGE_ICON,
    count: 0,
    component: MenuCreationPage,
  };
  public pageSubPayMethod = {
    title: 'Cuentas',
    icon: PAGE_ICON,
    count: 0,
    component: PayMethodsPage
  };
  public pageSubGifts = {
    title: 'Regalos',
    icon: PAGE_ICON,
    count: 0,
    component: GiftsPage,
  };

  public pages = [];
  private orderPageNav: Enums.typeOfRestaurant;
  public ticketToPrint: Print;
  private subscriptionsArray: Array<Subscription> = [];

  constructor(
    platform: Platform,
    statusBar: StatusBar,
    public events: Events,
    public afAuth: AngularFireAuth,
    public notificationProvider: NotificationProvider,
    public storeProvider: StoreProvider,
    public orderProvider: OrderProvider,
    public notificationBadgesProvider: NotificationBadgesProvider,
    public tableMovementsProvider: TableMovementsProvider,
    public bookingProvider: BookingProvider,
    public settingsProvider: SettingProvider,
    public toastCtrl: ToastController,
    public menu: MenuController,
    public batchesProvider: BatchesProvider,
    public userProvider: UserProvider,
    public commonProvider: CommonCodeProvider,
    public modalCtrl: ModalController,
    public loadingCtrl: LoadingController,
    public generalProvider: GeneralProvider,
    private app: App,
    public commonCodeProvider: CommonCodeProvider,
    public intervalsProvider: IntervalsProvider,
    public printProvider: PrintProvider,
    public soundsProvider: SoundsProvider,
    private paymentProvider: PaymentProvider
  ) {
    platform.ready().then(() => {
      this.intervalsProvider.init();
      this.settingsProvider.getConstants().then((res) => {
        this.daysLog = res.daysRestoLog;
      });
      this.settingsProvider.getConstants().then((res) => {
        this.restoLog = res.restoLog;
      });
      this.generalProvider
        .getServerTime()
        .then((res) => {
          this.generalProvider.setServerTime(res);
          this.firstLoad = true;
          statusBar.styleDefault();
          this.generalProvider.setServerTime(res);
          this.settingsProvider.getConstantsOnce();
          // check auth on init
          afAuth.authState.take(1).subscribe((authData) => {
            this.checkInternetConection();
            // if user logged in
            if (authData) {
              userProvider.initProviders(authData);
              this.events.subscribe('LogOut', (res) => {
                Swal({
                  type: 'error',
                  title: 'Error',
                  html:
                    'El restaurante asociado a ésta cuenta ya no existe.' +
                    '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsAccept" type="button" role="button"" class="customSwalBtnRed">' +
                    'Aceptar' +
                    '</button>',
                  showCancelButton: false,
                  showConfirmButton: false,
                });
                let btn3 = document.getElementById('btnGiveOptionsAccept');
                btn3.addEventListener('click', (e: Event) => {
                  Swal.close();
                  this.logout();
                });
              });
            } else {
              this.nav.setRoot(LoginPage);
            }
          });
          events.subscribe('superName', (storeName) => {
            this.superUs = storeName;
          });
          events.subscribe('superUserLogin', () => {
            //Once the superUser has picked a restaurant, it can now subscribe to notifications and initialize badges
            this.userLoginSubscribeNotificationsAndBadges();
          });
          events.subscribe('notiAllowChange', () => {
            this.checkIfUserAllowsNotifications();
          });

          // listen for auth change
          userProvider.authenticated.subscribe((user) => {
            this.events.subscribe('LogOut', (res) => {
              Swal({
                type: 'error',
                title: 'Error',
                html:
                  'El restaurante asociado a ésta cuenta ya no existe.' +
                  '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsAccept" type="button" role="button"" class="customSwalBtnRed">' +
                  'Aceptar' +
                  '</button>',
                showCancelButton: false,
                showConfirmButton: false,
              });
              let btn3 = document.getElementById('btnGiveOptionsAccept');
              btn3.addEventListener('click', (e: Event) => {
                Swal.close();
                this.logout();
              });
            });
            if (user == AUTH_ERROR_NO_PERMISSION) {
              Swal({
                type: 'error',
                title: 'Error',
                html:
                  'No tiene permisos para ingresar. Contacte con un administrador.' +
                  '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsAccept" type="button" role="button"" class="customSwalBtnRed">' +
                  'Aceptar' +
                  '</button>',
                showCancelButton: false,
                showConfirmButton: false,
              });
              let btn3 = document.getElementById('btnGiveOptionsAccept');
              btn3.addEventListener('click', (e: Event) => {
                Swal.close();
              });
              // logout
              this.logout();
            } else if (user) {
              this.user = user;
              this.userProvider.setCurrent(user);
              this.deployVersion = DEPLOY_VERSION;
              if (user.userType == Enums.userType.MARKET) {
                this.userLoginMarket();
              } else {
                this.orderProvider.takeAwayOrdersSubject.subscribe((res) => {
                  this.takeAwayPendingOrders = res.filter((ta) => {
                    return ta.status == Enums.orderStatus.Pendiente;
                  });
                });
                setInterval(() => {
                  if (
                    this.takeAwayPendingOrders &&
                    this.takeAwayPendingOrders.length > 0
                  ) {
                    this.soundsProvider.playPendingTaSound();
                  }
                }, TAKE_AWAY_SOUND_TIME);
                //DO CLEAR
                setInterval(() => {
                  this.checkTakeAwayHours();
                  this.checkBookingHours();
                }, 5000 * 60);

                setInterval(() => {
                  if (this.confirmationCashOpenings) {
                    for (let cashConfirmation of this
                      .confirmationCashOpenings) {
                      this.soundsProvider.addSoundNotification(
                        this.storeProvider.getCurrent().id,
                        Enums.SoundNotificationType
                          .PAYMENT_CONFIRMATION_NEEDED_CASH,
                        null,
                        cashConfirmation.tableNumberToShow
                          ? cashConfirmation.tableNumberToShow
                          : cashConfirmation.tableNumber
                      );
                    }
                  }
                }, 1000 * 15);
                if (user.isSuperUser) {
                  this.isSuperUser = true;
                  this.pagesBuilder({ type: Enums.userType.admin, isSuperUser: true });
                  this.nav.setRoot(SuperLoginPage);
                } else {
                  this.checkCashRegister();
                  this.userLoginSubscribeNotificationsAndBadges();
                  // this.nav.setRoot(this.homePage.component, { restoTypeFormat: this.orderPageNav});
                }
                //subscribes normal user to notifications and initializes badges
              }
              this.settingsProvider.adminStatus();
              events.subscribe('restostatus', (restostatus) => {
                if (restostatus == false) {
                  this.logout();
                  this.user = null;
                  this.restaurant = null;
                  this.resto = null;
                  this.nav.push(LoginPage);
                  Swal({
                    type: 'info',
                    title: 'Problema de conexión',
                    html:
                      'Error al conectarse con la base de datos. Intente más tarde.' +
                      '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsAccept" type="button" role="button"" class="customSwalBtnRed">' +
                      'Aceptar' +
                      '</button>',
                    showCancelButton: false,
                    showConfirmButton: false,
                  });
                  let btn3 = document.getElementById('btnGiveOptionsAccept');
                  btn3.addEventListener('click', (e: Event) => {
                    Swal.close();
                  });
                }
              });
            } else if (user === false) {
              this.unSubNoti();
              this.nav.setRoot(LoginPage);
            }
          });
        })
        .catch(() => {
          this.errorSwal(
            'Error de conexión',
            'Compruebe su conexión a internet y vuelva a cargar la página'
          );
        });
    });
  }

  userLoginSubscribeNotificationsAndBadges() {
    this.events.subscribe('GotStore', (store) => {
      this.restaurant = store;
      this.pagesBuilder({ type: this.user.userType, store })
      if (this.firstLoad) {
        this.setIsAlive();
        this.nav.setRoot(this.homePage.component, {
          restoTypeFormat: this.orderPageNav,
        });
        this.suscribeToPrinting();
        this.printProvider.init();
      }
      this.firstLoad = false;
      this.events.subscribe('updateMyBadges', (res) => {
        this.updateBadge(res);
      });
      //set unread notifications on login
      this.updateBadge(this.notificationBadgesProvider.getNotificationBadges());
    });
  }

  userLoginMarket() {
    this.pagesBuilder({ type: Enums.userType.MARKET });
    this.nav.setRoot(this.homePage.component);
  }

  checkInternetConection() {
    setInterval(() => {
      if (this.user && this.user.userType != Enums.userType.MARKET) {
        this.checkPendingcashConfirmation();
        this.checkNewClosedTables();
      }
      this.generalProvider
        .getServerTime()
        .then((res) => {
          this.generalProvider.setServerTime(res);
          if (!this.connected) {
            this.nav.setRoot(this.homePage.component);
            this.pinMenu(this.pinUpMenuState);
          }
          this.connected = true;
        })
        .catch(() => {
          if (this.connected) {
            this.pinUpMenuState = this.userProvider.getPinUnPin();
            this.pageBeforeConnectionLost = this.app.getActiveNav().getActive();
            this.paramsBeforeConnectionLost = this.app
              .getActiveNav()
              .getActive()
              .getNavParams();
            this.events.publish('CloseModal');
            this.nav.setRoot(ConnectionLostPage);
            this.pinMenu(false);
          }
          this.connected = false;
        });
    }, 30000);
  }

  setIsAlive() {
    this.setAliveLogic();
    setInterval(() => {
      this.setAliveLogic();
    }, 1000 * 60 * 2);
  }

  setAliveLogic() {
    this.generalProvider.getServerTime().then((serverTime) => {
      let time = moment(serverTime).toISOString();
      let formatTime = moment(serverTime).format('YYYY-MM-DD');
      let arrayAlive = [];
      if (!this.isSuperUser && this.restaurant) {
        this.storeProvider.getAliveArray().subscribe((alive: any) => {
          if (this.daysLog) {
            if (alive.daysArray && alive.daysArray.length) {
              arrayAlive = alive.daysArray;
              if (
                moment(arrayAlive[arrayAlive.length - 1]).format('YYYY-MM-DD') <
                formatTime
              )
                arrayAlive.push(formatTime);
            } else {
              arrayAlive.push(formatTime);
            }
            this.storeProvider.setDaysArray(arrayAlive);
          }
        });
        this.storeProvider.setIsAlive(this.restaurant.name, time);
      }
    });
  }

  checkPendingcashConfirmation() {
    let cashConfirmations = this.storeProvider.getCashConfirmations();
    if (cashConfirmations && cashConfirmations.length) {
      this.confirmationCashOpenings =
        this.commonCodeProvider.cloneArray(cashConfirmations);
      if (
        !this.modalInProcess &&
        this.confirmationCashOpenings &&
        this.confirmationCashOpenings.length > 0
      ) {
        this.openModal();
        this.modalInProcess = true;
        if (this.modal) {
          this.modal.onDidDismiss((data) => {
            this.modalInProcess = false;
          });
        } else {
          this.modalInProcess = false;
        }
      }
    }
  }

  checkNewClosedTables() {
    this.closedTables = this.storeProvider.getClosedTables();
    if (this.closedTables && this.closedTables.length > 0) {
      for (let closed of this.closedTables) {
        if (!closed.dismissed) {
          this.showClosedTableNot(closed);
        }
      }
    }
  }

  openModal() {
    if (this.confirmationCashOpenings.length == 0) return;
    let conf = this.confirmationCashOpenings[0];
    let tableFamily = this.tableMovementsProvider.getFamilyById(
      conf.tableOpeningFamilyId
    );
    if (tableFamily) {
      if (this.user) {
        if (this.user.userType == Enums.userType.waiter) {
          if (
            tableFamily &&
            tableFamily.waiter &&
            tableFamily.waiter.id == this.user.id
          ) {
            this.openConfirmationModal(conf);
          } else {
            this.confirmationCashOpenings.splice(0, 1);
            this.openModal();
          }
        } else {
          this.openConfirmationModal(conf);
        }
      }
    } else {
      this.tableMovementsProvider.deleteBrokenConfirmation(conf.id);
    }
  }

  openConfirmationModal(conf) {
    if (
      this.tableMovementsProvider.getFamilyInitiated() &&
      this.tableMovementsProvider.getFamilyInitiated().length > 0
    ) {
      this.modal = this.modalCtrl.create(ModalFamilyConfirmationPage, {
        toConfirm: conf,
      });
      this.modal.present();
    }
  }

  async showClosedTableNot(closedTable) {
    let text =
      'Número de mesa: ' +
      this.commonCodeProvider.getTableNumberToShow(closedTable) +
      '<br> Usuario: ' +
      (closedTable.userName || 'Anónimo');
    if (closedTable.noOrders) text += '<br> Sin consumo';
    if (closedTable.paymentId) {
      let res = await this.paymentProvider
        .getPaymentItemsFirebase(closedTable.paymentId)
        .catch((err) => {});
      if (res && res.payment) {
        text += ' <br>' + res.payment.paymentType;
        if (res.payment.payMethod) {
          text += ' - ' + res.payment.payMethod;
        }
      }
    }
    Swal({
      title: 'Mesa Paga',
      html: text,
      type: 'success',
    });
    this.storeProvider.updateClosedTable(closedTable.tableId);
  }

  checkTakeAwayHours() {
    this.takeAway = [];
    this.bookingProvider
      .getAllFutureTakeAways(this.user.storeId, this.takeAway)
      .then((res) => {
        let ta: any = res;
        this.takeAway = ta;
        let tanumber = 0;
        this.data = '';
        for (let i = 0; i < this.takeAway.length; i++) {
          let timenow = this.generalProvider
            .getCalculatedTime()
            .format('YYYY-MM-DD HH:mm:ss');
          let a = moment(
            this.takeAway[i].createdAt,
            'DD-MM-YYYY HH:mm:ss'
          ).format('YYYY-MM-DD HH:mm:ss');
          let ahour = moment(a, 'YYYY-MM-DD HH:mm:ss');
          let dif = ahour.diff(timenow, 'hours');
          if (dif <= 1 && dif >= 0) {
            tanumber = tanumber + 1;
            this.data =
              'Tiene' + ' ' + tanumber + ' ' + 'take away/s cercano/s ';
          }
        }
      });
  }

  checkBookingHours() {
    this.booking = [];
    this.bookingProvider.getAllFutureBookings(this.user.storeId).then((res) => {
      let book: any = res;
      this.booking = book;
      let bonumber = 0;
      this.databo = '';
      for (let i = 0; i < this.booking.length; i++) {
        let timenow = this.generalProvider
          .getCalculatedTime()
          .format('YYYY-MM-DD HH:mm:ss');
        let a = moment(this.booking[i].bookingDate, 'YYYY-MM-DD HH:mm').format(
          'YYYY-MM-DD HH:mm:ss'
        );
        let ahour = moment(a, 'YYYY-MM-DD HH:mm:ss');
        let dif = ahour.diff(timenow, 'hours');
        if (dif <= 1 && dif >= 0) {
          bonumber = bonumber + 1;
          this.databo = 'Tiene ' + bonumber + ' ' + 'reserva/s cercana/s  ';
        }
      }
    });
  }

  checkIfUserAllowsNotifications() {
    this.storeProvider
      .get(this.user.storeId)
      .take(1)
      .subscribe((resto) => {
        this.resto = resto;
        if (this.resto.allowNotifications) {
          this.subNoti();
        } else {
          this.unSubNoti();
        }
      });
  }
  toggleGroup(group) {
    if (this.isGroupShown(group)) {
      this.shownGroup = null;
    } else {
      this.shownGroup = group;
    }
  }
  isGroupShown(group) {
    return this.shownGroup === group;
  }

  // returns the index of the menu page
  findIndexOfPage(pageName) {
    return this.pages
      .map(function (page) {
        return page.component;
      })
      .indexOf(pageName);
  }

  //listens for changes in the providers of order,tablemovment, and booking to update notification badge

  updateBadge(x) {
    if (x) {
      let orderBadges = x.orderTa + x.orderTo + x.orderBook;
      let tableActivityBadges = x.tableActivity;
      let bookingsBadges = x.bookConf + x.bookCanc + x.bookAsist;

      if (this.pages[this.findIndexOfPage(OrderPage)])
        this.pages[this.findIndexOfPage(OrderPage)].count = orderBadges;
      if (this.pages[this.findIndexOfPage(RestoActivityPage)])
        this.pages[this.findIndexOfPage(RestoActivityPage)].count =
          tableActivityBadges;
      if (this.pages[this.findIndexOfPage(BookingPage)])
        this.pages[this.findIndexOfPage(BookingPage)].count = bookingsBadges;
      this.allBadges = orderBadges + tableActivityBadges + bookingsBadges;
      this.notificationBadgesProvider.setAllBadges(this.allBadges);
    }
  }

  // subscribe for notifications
  subNoti() {
    let isShowing = false;
    let notiCount = 0;
    let alert;
    // subscribe to notifications
    this.notiSubcriber = this.notificationProvider
      .all()
      .subscribe((records) => {
        // Only listen for new notifcation

        if (records.length > notiCount && !isShowing) {
          isShowing = true;
          // show the notifications
          let timerCountDown = this.timerCount;
          //DO CLEAR
          let interval = setInterval(() => {
            if (timerCountDown > 0) {
              timerCountDown--;
            } else {
              clearInterval(interval);
              alert.dismiss();
              isShowing = false;
            }
          }, 1000);
          alert = Swal({
            type: 'info',
            title: 'Nueva Orden!',
            html:
              'Hay órdenes que han sido creadas' +
              '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsAccept" type="button" role="button"" class="customSwalBtnRed">' +
              'Ver orden' +
              '</button>' +
              '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsCancel" type="button" role="button" class="customSwalBtnGreen">' +
              'Cerrar' +
              '</button>',
            showCancelButton: false,
            showConfirmButton: false,
            allowOutsideClick: false,
            allowEnterKey: false,
            allowEscapeKey: false,
          });
          let btn = document.getElementById('btnGiveOptionsAccept');
          btn.addEventListener('click', (e: Event) => {
            this.nav.setRoot(OrderPage);
            this.notificationProvider.removeAll(records);
            clearInterval(interval);
            isShowing = false;
            Swal.close();
          });
          let btn2 = document.getElementById('btnGiveOptionsCancel');
          btn2.addEventListener('click', (e: Event) => {
            this.notificationProvider.removeAll(records);
            clearInterval(interval);
            isShowing = false;
          });
        }

        notiCount = records.length;
      });
  }

  unSubNoti() {
    if (this.notiSubcriber) {
      this.notiSubcriber.unsubscribe();
    }
  }

  openPage(page) {
    // Reset the content nav to have just this page
    // we wouldn't want the back button to show in this scenario
    if (page == this.pages[this.findIndexOfPage(RestoActivityPage)]) {
      this.notificationBadgesProvider.resetBadge('tableActivity');
      page.count = 0;
    }

    [this.pageOrder.title, this.pageSubUsers.title].find(
      (title) => title === page.title
    )
      ? this.nav.setRoot(page.component, { restoTypeFormat: this.orderPageNav })
      : this.nav.setRoot(page.component);
  }

  logoutBtnClick() {
    Swal({
      title: 'Salir de Menoo',
      html:
        '¿Está seguro de que desea salir de Menoo?' +
        '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsAccept" type="button" role="button"" class="customSwalBtnGreen">' +
        'Aceptar' +
        '</button>' +
        '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsCancel" type="button" role="button"" class="customSwalBtnRed">' +
        'Cancelar' +
        '</button>',
      showConfirmButton: false,
    });
    let btn = document.getElementById('btnGiveOptionsAccept');
    btn.addEventListener('click', () => {
      Swal.close();
      this.logout();
    });
    let btn2 = document.getElementById('btnGiveOptionsCancel');
    btn2.addEventListener('click', () => {
      Swal.close();
    });
  }

  // logout
  logout() {
    let loader = this.loadingCtrl.create({
      content: 'Cerrando sesión ...',
    });
    loader.present();
    this.userProvider.logout().then((after) => {
      this.unsubscribeAll();
      window.location.reload();
    });
  }

  turnSound(value) {
    this.user.activeSound = value;
    this.userProvider.setOnOffSound(value);
  }
  pinMenu(value) {
    this.user.pinMenu = value;
    this.userProvider.pinUnPinMenu(value);
  }

  errorSwal(title, msg) {
    Swal({
      type: 'error',
      title: title,
      html:
        msg +
        '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsAccept" type="button" role="button"" class="customSwalBtnRed">' +
        'Aceptar' +
        '</button>',
      showCancelButton: false,
      showConfirmButton: false,
    });
    let btn3 = document.getElementById('btnGiveOptionsAccept');
    btn3.addEventListener('click', (e: Event) => {
      Swal.close();
    });
  }

  checkCashRegister() {
    this.events.subscribe('NoCashRegister', async () => {
      this.events.unsubscribe('NoCashRegister');
      // this.generalProvider.getCurrency();
      const modal = this.modalCtrl.create(ModalOpenCashRegisterPage);
      modal.present();
    })
  }

  pagesBuilder(data: {
    type: Enums.userType,
    store?: Store,
    isSuperUser?: boolean
  }) {
    const isResto = data.isSuperUser ? true : data.store && data.store.isResto;
    const hasBookings = data.isSuperUser ? true : data.store && !data.store.disableBookings;
    const hastA = data.isSuperUser ? true : data.store && (data.store.isTakeAway || (data.store.isMarket && data.store.market));

    this.pages = [];
    this.submenus = [];
    switch (data.type) {
      case Enums.userType.MARKET:
        this.pages.push(this.pageMarketDetails);
        this.pages.push(this.pageMarketFinances);
        break;
      case Enums.userType.admin:
        this.submenus.push(this.pageSubMenu);
        this.submenus.push(this.pageSubMenuCreator);
        if (isResto) {
          this.pages.push(this.pageActivity);
          this.submenus.push(this.pageSubTables);
          if (hasBookings) {
            this.pages.push(this.pageBook);
            if (hastA) {
              this.orderPageNav = Enums.typeOfRestaurant.all;
            } else {
              this.orderPageNav = Enums.typeOfRestaurant.allButTa;
            }
          } else if (hastA) {
            this.orderPageNav = Enums.typeOfRestaurant.allButBook;
          } else {
            this.orderPageNav = Enums.typeOfRestaurant.onlyTo;
          }
          this.pages.push(this.pageSearch);
          this.pages.push(this.pageMorose);
        } else {
          this.orderPageNav = Enums.typeOfRestaurant.onlyTa;
        }
        this.pages.push(this.pageOrder);
        if (this.commonCodeProvider.hasAdminModule(this.restaurant, Enums.AdminModulesIds.GESTION) && this.restaurant && this.restaurant.moduleManualOrders) this.pages.push(this.pageAdminOrder);
        if (this.restaurant && this.restaurant.moduleCashRegister) this.pages.push(this.pageCashRegister);
        this.pages.push(this.pageFinances);
        this.pages.push(this.pageRefunds);
        this.pages.push(this.pageSettings);
        this.submenus.push(this.pageSubCategories);
        this.submenus.push(this.pageSubExtras);
        this.submenus.push(this.pageSubPayMethod);
        this.submenus.push(this.pageSubGifts);
        this.submenus.push(this.pageSubUsers);
        this.submenus.push(this.pageSubSectors);
        break;
      case Enums.userType.cahseer:
        if (isResto) {
          this.pages.push(this.pageActivity);
          this.submenus.push(this.pageSubMenu);
          this.submenus.push(this.pageSubTables);
          if (hasBookings) {
            this.pages.push(this.pageBook);
            if (hastA) {
              this.orderPageNav = Enums.typeOfRestaurant.all;
            } else {
              this.orderPageNav = Enums.typeOfRestaurant.allButTa;
            }
          } else if (hastA) {
            this.orderPageNav = Enums.typeOfRestaurant.allButBook;
          } else {
            this.orderPageNav = Enums.typeOfRestaurant.onlyTo;
          }
        } else {
          this.orderPageNav = Enums.typeOfRestaurant.onlyTa;
        }
        this.pages.push(this.pageOrder);
        if (this.commonCodeProvider.hasAdminModule(this.restaurant, Enums.AdminModulesIds.GESTION) &&this.restaurant &&  this.restaurant.moduleManualOrders) this.pages.push(this.pageAdminOrder);
        this.submenus.push(this.pageSubCategories);
        this.submenus.push(this.pageSubExtras);
        break;
      case Enums.userType.waiter:
        if (isResto) {
          this.pages.push(this.pageActivity);
          if (hasBookings) {
            this.orderPageNav = Enums.typeOfRestaurant.allButTa;
          } else {
            this.orderPageNav = Enums.typeOfRestaurant.onlyTo;
          }
        }
        this.pages.push(this.pageOrder);
        break;
      default:
        this.submenus.push(this.pageSubMenu);
        this.submenus.push(this.pageSubMenuCreator);
        if (isResto) {
          this.pages.push(this.pageActivity);
          this.submenus.push(this.pageSubTables);
          if (hasBookings) {
            this.pages.push(this.pageBook);
            if (hastA) {
              this.orderPageNav = Enums.typeOfRestaurant.all;
            } else {
              this.orderPageNav = Enums.typeOfRestaurant.allButTa;
            }
          } else if (hastA) {
            this.orderPageNav = Enums.typeOfRestaurant.allButBook;
          } else {
            this.orderPageNav = Enums.typeOfRestaurant.onlyTo;
          }
          this.pages.push(this.pageSearch);
          this.pages.push(this.pageMorose);
        } else {
          this.orderPageNav = Enums.typeOfRestaurant.onlyTa;
        }
        this.pages.push(this.pageOrder);
        if (this.commonCodeProvider.hasAdminModule(this.restaurant, Enums.AdminModulesIds.GESTION) &&this.restaurant &&  this.restaurant.moduleManualOrders) this.pages.push(this.pageAdminOrder);
        this.pages.push(this.pageFinances);
        this.pages.push(this.pageRefunds);
        this.pages.push(this.pageSettings);
        this.submenus.push(this.pageSubCategories);
        this.submenus.push(this.pageSubPayMethod);
        this.submenus.push(this.pageSubExtras);
        this.submenus.push(this.pageSubGifts);
        this.submenus.push(this.pageSubUsers);
        this.submenus.push(this.pageSubSectors);
        break;
    }
    if (data.type == Enums.userType.MARKET) {
      this.homePage = this.pageMarketDetails;
    } else {
      if (this.orderPageNav == Enums.typeOfRestaurant.onlyTa) {
        this.homePage = this.pageOrder;
      } else {
        this.homePage = this.pageActivity;
      }
      this.userProvider.setTypeOfRestaurant(this.orderPageNav);
    }
  }

  suscribeToPrinting() {
    this.events.subscribe('imageToPrint', async (tickets) => {
      let ticketsToPrint = [];

      //convert html to images
      for (let index = 0; index < tickets.length; index++) {
        this.ticketToPrint = tickets[index].printData;
        //delay 4secs to render html
        await this.commonCodeProvider.sleep(4);
        let canvas = await html2canvas(this.html2canvas.nativeElement);
        ticketsToPrint.push({
          ticket: tickets[index],
          image: canvas.toDataURL('image / png', 1),
        });
      }
      //send to print
      this.events.publish('printTicket', ticketsToPrint);
    });
  }

  unsubscribeAll() {
    this.subscriptionsArray.forEach((sub) => {
      if (sub) sub.unsubscribe();
    });
    this.events.unsubscribe('imageToPrint');
    this.events.unsubscribe('updateMyBadges');
  }
}
