import { Component, ElementRef, ViewChild } from '@angular/core';
import { StatusBar } from '@ionic-native/status-bar';
// import providers
import { AngularFireAuth } from 'angularfire2/auth/auth';
import {
  App,
  Events,
  MenuController,
  Modal,
  ModalController,
  Platform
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
import { User } from "../models/user";
import { RestoActivityPage } from '../pages/restoActivity/restoActivity';
// import models
import { GeneralProvider } from '../providers/API/general/general';
import { BookingProvider } from '../providers/booking/booking';
import { CommonCodeProvider } from '../providers/common-code/common-code';
import {
  AUTH_ERROR_NO_PERMISSION,
  DEPLOY_VERSION,
  PAGE_ICON,
  SECONDS_TO_CLOSE_NOTIFICATION,
  TAKE_AWAY_SOUND_TIME
} from '../providers/constants';
import { IntervalsProvider } from '../providers/intervals/intervals';
import { LoadingProvider } from '../providers/loading/loading';
import { NotificationProvider } from '../providers/notification/notification';
import { NotificationBadgesProvider } from '../providers/notificationBadges/notificationBadges';
import { OrderProvider } from '../providers/order/order';
import { ADMIN_PAGES } from '../providers/pages';
import { PaymentProvider } from '../providers/payment/payment';
import { PrintProvider } from '../providers/print/print';
import { SettingProvider } from '../providers/setting/setting';
import { SoundsProvider } from '../providers/sounds/sounds';
import { StoreProvider } from '../providers/store/store';
import { TableMovementsProvider } from '../providers/tableMovements/tableMovements';
import { UserProvider } from '../providers/user/user';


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
  shownGroupStock = null;
  allBadges: number;
  mozoStore: any;
  databononac: string;
  bookNonAc: Array<Bookings>;
  booking: Array<Bookings>;
  takeAway: Array<TakeAwayOpening>;
  data: string;
  databo: string;
  submenus: Array<{ title: string, icon: any, count: number, component: any }>;
  submenusStock: Array<{ title: string, icon: any, count: number, component: any }>;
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
  public pageBeforeConnectionLost;
  private confirmationCashOpenings;
  private closedTables;
  public paramsBeforeConnectionLost;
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
    component: ADMIN_PAGES.PLACE_ACTIVITY_PAGE,
  };
  public pageBook = {
    title: 'Reservas',
    icon: PAGE_ICON,
    count: 0,
    component: ADMIN_PAGES.BOOKINGS_PAGE,
  };
  public pageOrder = {
    title: 'Órdenes online',
    icon: PAGE_ICON,
    count: 0,
    component: ADMIN_PAGES.ORDER_PAGE,
  };
  public pageAdminOrder = {
    title: 'Pedidos',
    icon: PAGE_ICON,
    count: 0,
    component: ADMIN_PAGES.ADMIN_ORDERS_PAGE,
  };
  public pageCashRegister = {
    title: 'Cajas',
    icon: PAGE_ICON,
    count: 0,
    component: ADMIN_PAGES.CASH_REGISTER_PAGE,
  }
  public pageSearch = {
    title: 'Histórico de Mesas',
    icon: PAGE_ICON,
    count: 0,
    component: ADMIN_PAGES.SEARCH_TABLE_HIST_PAGE,
  };
  public pageFinances = {
    title: 'Finanzas',
    icon: PAGE_ICON,
    count: 0,
    component: ADMIN_PAGES.FINANCES_PAGE,
  };
  public pageMorose = {
    title: 'Mesas Morosas',
    icon: PAGE_ICON,
    count: 0,
    component: ADMIN_PAGES.MOROSE_PAGE,
  };
  public pageSettings = {
    title: 'Ajustes del Lugar',
    icon: PAGE_ICON,
    count: 0,
    component: ADMIN_PAGES.SETTINGS_PAGE,
  };
  public pageRefunds = {
    title: 'Pagos y reembolsos',
    icon: PAGE_ICON,
    count: 0,
    component: ADMIN_PAGES.REFUNDS_PAGE,
  };
  public pageMarketDetails = {
    title: 'Detalle de mercado',
    icon: PAGE_ICON,
    count: 0,
    component: ADMIN_PAGES.MARKET_DETAILS_PAGE,
  };
  public pageMarketFinances = {
    title: 'Finanzas',
    icon: PAGE_ICON,
    count: 0,
    component: ADMIN_PAGES.MARKET_FINANCES_PAGE,
  };
  public pageSubMenu = {
    title: 'Platos',
    icon: PAGE_ICON,
    count: 0,
    component: ADMIN_PAGES.CATEGORIES_PAGE,
  };
  public pageSubTables = {
    title: 'Mesas',
    icon: PAGE_ICON,
    count: 0,
    component: ADMIN_PAGES.TABLES_PAGE,
  };
  public pageSubCategories = {
    title: 'Categorías',
    icon: PAGE_ICON,
    count: 0,
    component: ADMIN_PAGES.CATEGORIES_ADMIN_PAGE,
  };
  public pageCondimentos = {
    title: 'Ingredientes',
    icon: PAGE_ICON,
    count: 0,
    component: ADMIN_PAGES.CONDIMENTOS_PAGE
  };
  public pageMedidas = {
    title: 'Medidas',
    icon: PAGE_ICON,
    count: 0,
    component: ADMIN_PAGES.MEDIDAS_PAGE
  };
  public pageFormas = {
    title: 'Configuración de Compras',
    icon: PAGE_ICON,
    count: 0,
    component: ADMIN_PAGES.FORMAS_PAGE
  };

  public pageCargaCondimentos = {
    title: 'Ingreso de Compras',
    icon: PAGE_ICON,
    count: 0,
    component: ADMIN_PAGES.CARGA_CONDIMENTOS_PAGE
  };
  public pageSubExtras = {
    title: 'Extras',
    icon: PAGE_ICON,
    count: 0,
    component: ADMIN_PAGES.EXTRA_PAGE,
  };
  public pageSubUsers = {
    title: 'Gestión de Usuarios',
    icon: PAGE_ICON,
    count: 0,
    component: ADMIN_PAGES.WAITERS_PAGE,
  };
  public pageSubSectors = {
    title: 'Sistema de Impresión',
    icon: PAGE_ICON,
    count: 0,
    component: ADMIN_PAGES.PRINT_SECTORS_PAGE,
  };
  public pageSubMenuCreator = {
    title: 'Creador de Menu',
    icon: PAGE_ICON,
    count: 0,
    component: ADMIN_PAGES.MENUS_PAGE,
  };
  public pageSubPayMethod = {
    title: 'Cuentas',
    icon: PAGE_ICON,
    count: 0,
    component: ADMIN_PAGES.PAY_METHODS_PAGE,
  };
  public pageSubGifts = {
    title: 'Regalos',
    icon: PAGE_ICON,
    count: 0,
    component: ADMIN_PAGES.GIFTS_PAGE,
  };

  public pages = [];
  private orderPageNav: Enums.typeOfRestaurant;
  public ticketToPrint: Print;
  private subscriptionsArray: Array<Subscription> = [];

  constructor(
    public platform: Platform,
    public statusBar: StatusBar,
    private app: App,
    public afAuth: AngularFireAuth,
    public bookingProvider: BookingProvider,
    public commonCodeProvider: CommonCodeProvider,
    public events: Events,
    public generalProvider: GeneralProvider,
    public intervalsProvider: IntervalsProvider,
    public loading: LoadingProvider,
    public menu: MenuController,
    public modalCtrl: ModalController,
    public notificationBadgesProvider: NotificationBadgesProvider,
    public notificationProvider: NotificationProvider,
    public orderProvider: OrderProvider,
    public paymentProvider: PaymentProvider,
    public printProvider: PrintProvider,
    public settingsProvider: SettingProvider,
    public soundsProvider: SoundsProvider,
    public storeProvider: StoreProvider,
    public tableMovementsProvider: TableMovementsProvider,
    public userProvider: UserProvider
  ) {
    this.platform.ready().then(() => this.initApp());
  }

  async initApp() {
    this.intervalsProvider.init();
    this.settingsProvider.getConstants().then((res) => {
      this.daysLog = res.daysRestoLog;
      this.restoLog = res.restoLog;
    });

    try {
      await this.loading.present('Iniciando...');
      const res = await this.generalProvider.getServerTime();
      this.generalProvider.setServerTime(res);
      this.firstLoad = true;
      this.statusBar.styleDefault();
      this.generalProvider.setServerTime(res);
      this.settingsProvider.getConstantsOnce();

      this.events.subscribe('superName', (storeName) => {
        this.superUs = storeName;
      });
      this.events.subscribe('superUserLogin', () =>
        // Once the superUser has picked a restaurant,
        // it can now subscribe to notifications and initialize badges
        this.userLoginSubscribeNotificationsAndBadges()
      );
      this.events.subscribe('notiAllowChange', () =>
        this.checkIfUserAllowsNotifications()
      );

      this.subscribeForceLogout();
      await this.loading.dismiss();

      // check auth on init
      this.afAuth.authState.take(1).subscribe(async (authData) => {
        this.checkInternetConection();
        // if user logged in
        if (authData) {
          await this.loading.present('Iniciando...');
          this.userProvider.initProviders(authData);
        } else {
          this.nav.setRoot(ADMIN_PAGES.LOGIN_PAGE);
        }
      });

      // listen for auth change
      this.userProvider.authenticated.subscribe(async (user) => {
        if (user === AUTH_ERROR_NO_PERMISSION) {
          this.errorSwal(
            'Error',
            'No tiene permisos para ingresar. Contacte con un administrador.'
          );
          await this.loading.dismiss();
          this.logout();
        } else if (user === false) {
          this.unSubNoti();
          this.nav.setRoot(ADMIN_PAGES.LOGIN_PAGE);
          await this.loading.dismiss();
        } else if (user) {
          await this.loading.dismiss();
          await this.loading.present('Iniciando...');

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
                for (let cashConfirmation of this.confirmationCashOpenings) {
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
<<<<<<< HEAD
              this.pagesBuilder(Enums.userType.admin, true, true, true);
              this.nav.setRoot(ADMIN_PAGES.SUPER_LOGIN_PAGE)
=======
              this.pagesBuilder({ type: Enums.userType.admin, isSuperUser: true });
              this.nav.setRoot(ADMIN_PAGES.SUPER_LOGIN_PAGE)            
>>>>>>> a6a20211c35a7b11adcc3db8c65be6ee395cfa25
            } else {
              this.checkCashRegister();
              this.userLoginSubscribeNotificationsAndBadges();
              // this.nav.setRoot(this.homePage.component, { restoTypeFormat: this.orderPageNav});
            }
            //subscribes normal user to notifications and initializes badges
          }

          this.settingsProvider.adminStatus();

          this.events.subscribe('restostatus', (restostatus) => {
            if (restostatus == false) {
              this.logout();
              this.user = null;
              this.restaurant = null;
              this.resto = null;
              this.nav.push(ADMIN_PAGES.LOGIN_PAGE);
              this.errorSwal(
                'Problema de conexión',
                'Error al conectarse con la base de datos. Intente más tarde'
              );
            }
          });
        }
      });
    } catch (e) {
      this.errorSwal(
        'Error de conexión',
        'Compruebe su conexión a internet y vuelva a cargar la página'
      );
    }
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

        this.events.subscribe('updateMyBadges', (res) => {
          this.updateBadge(res);
        });
        //set unread notifications on login
        this.updateBadge(
          this.notificationBadgesProvider.getNotificationBadges()
        );

        this.printProvider.init();
      }
      this.firstLoad = false;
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
            this.nav.setRoot(ADMIN_PAGES.CONNECTION_LOST_PAGE);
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
      this.modal = this.modalCtrl.create(ADMIN_PAGES.MODAL_CONFIRMATION_PAGE, {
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


  toggleGroupStock(group) {
    if (this.isGroupShownStock(group)) {
      this.shownGroupStock = null;
    } else {
      this.shownGroupStock = group;
    }
  }

  isGroupShownStock(group) {
    return this.shownGroupStock === group;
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

      if (this.pages[this.findIndexOfPage(ADMIN_PAGES.ORDER_PAGE)])
        this.pages[this.findIndexOfPage(ADMIN_PAGES.ORDER_PAGE)].count =
          orderBadges;
      if (this.pages[this.findIndexOfPage(ADMIN_PAGES.PLACE_ACTIVITY_PAGE)])
        this.pages[
          this.findIndexOfPage(ADMIN_PAGES.PLACE_ACTIVITY_PAGE)
        ].count = tableActivityBadges;
      if (this.pages[this.findIndexOfPage(ADMIN_PAGES.BOOKINGS_PAGE)])
        this.pages[this.findIndexOfPage(ADMIN_PAGES.BOOKINGS_PAGE)].count =
          bookingsBadges;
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
            this.nav.setRoot(ADMIN_PAGES.ORDER_PAGE);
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
    if (
      page == this.pages[this.findIndexOfPage(ADMIN_PAGES.PLACE_ACTIVITY_PAGE)]
    ) {
      this.notificationBadgesProvider.resetBadge('tableActivity');
      page.count = 0;
    }

    [this.pageOrder.title, this.pageSubUsers.title].find(
      (title) => title === page.title
    )
      ? this.nav.setRoot(page.component, { restoTypeFormat: this.orderPageNav })
      : this.nav.setRoot(page.component);
  }

  openPageStock(page) {
    // Reset the content nav to have just this page
    // we wouldn't want the back button to show in this scenario
    if (page == this.pages[this.findIndexOfPage(RestoActivityPage)]) {
      this.notificationBadgesProvider.resetBadge('tableActivity');
      page.count = 0;
    }
    if (page.component.name == ADMIN_PAGES.ORDER_PAGE || page.component.name == ADMIN_PAGES.WAITERS_PAGE) {
      this.nav.setRoot(page.component, { restoTypeFormat: this.orderPageNav });
    } else {
      this.nav.setRoot(page.component);
    }
    this.toggleGroupStock(undefined);
  }


  // logout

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

  subscribeForceLogout() {
    this.events.subscribe('LogOut', () => {
      this.errorSwal(
        'Error',
        'El restaurante asociado a ésta cuenta ya no existe.'
      );
      this.logout();
    });
  }

  // logout
  logout() {
    this.loading.present('Cerrando sesión ...');
    this.userProvider.logout().then(() => {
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
    btn3.addEventListener('click', () => {
      Swal.close();
    });
  }

  checkCashRegister() {
    this.events.subscribe('NoCashRegister', async () => {
      this.events.unsubscribe('NoCashRegister');
      // this.generalProvider.getCurrency();
      const modal = this.modalCtrl.create(ADMIN_PAGES.MODAL_OPEN_CASH_REGISTER_PAGE);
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
<<<<<<< HEAD
    this.submenusStock = [];
    switch (type) {
=======
    switch (data.type) {
>>>>>>> a6a20211c35a7b11adcc3db8c65be6ee395cfa25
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
        this.submenusStock.push(this.pageCondimentos);
        this.submenusStock.push(this.pageMedidas);
        this.submenusStock.push(this.pageFormas);
        this.submenusStock.push(this.pageCargaCondimentos);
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
        if (this.restaurant && this.restaurant.moduleCashRegister) this.pages.push(this.pageCashRegister);
        this.submenus.push(this.pageSubCategories);
        this.submenusStock.push(this.pageCondimentos);
        this.submenusStock.push(this.pageMedidas);
        this.submenusStock.push(this.pageFormas);
        this.submenusStock.push(this.pageCargaCondimentos);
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
<<<<<<< HEAD
        this.submenusStock.push(this.pageCondimentos);
        this.submenusStock.push(this.pageMedidas);
        this.submenusStock.push(this.pageFormas);
        this.submenusStock.push(this.pageCargaCondimentos);
=======
        this.submenus.push(this.pageSubPayMethod);
>>>>>>> a6a20211c35a7b11adcc3db8c65be6ee395cfa25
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
