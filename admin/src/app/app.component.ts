import { RefundsPage } from './../pages/refunds/refunds';
import { SearchPage } from './../pages/search/search';
import { Component } from '@angular/core';
import { Platform, ToastController, MenuController, ModalController, LoadingController, Modal } from 'ionic-angular';
import { ViewChild } from '@angular/core';
import { StatusBar } from '@ionic-native/status-bar';
import { AUTH_ERROR_NO_PERMISSION, SECONDS_TO_CLOSE_NOTIFICATION } from "../providers/constants";

// import providers
import { AngularFireAuth } from "angularfire2/auth/auth";

import { NotificationProvider } from "../providers/notification/notification";
import { UserProvider } from "../providers/user/user";
import { StoreProvider } from "../providers/store/store";
import { OrderProvider } from "../providers/order/order";
import { TableMovementsProvider } from "../providers/tableMovements/tableMovements";
import { BookingProvider } from "../providers/booking/booking";

// import pages
import { HomePage } from '../pages/home/home';
import { CategoriesPage } from '../pages/categories/categories';
import { CategoriesAdminPage } from '../pages/categoriesAdmin/categoriesAdmin';
import { CategoryAdminPage } from '../pages/categoryAdmin/categoryAdmin';
import { TablesPage } from '../pages/tables/tables';
import { OrderPage } from '../pages/order/order';
import { BookingPage } from '../pages/booking/booking';
import { ExtraPage } from '../pages/extra/extra';
import { RestoActivityPage } from '../pages/restoActivity/restoActivity';
import { LoginPage } from "../pages/login/login";
import { SuperLoginPage } from "../pages/superLogin/superLogin";
import { SettingPage } from '../pages/setting/setting';
import { User } from "../models/user";
import { BehaviorSubject } from "rxjs/BehaviorSubject";
import { Events } from 'ionic-angular';
import { Store } from '../models/store';
import { NotificationBadgesProvider } from '../providers/notificationBadges/notificationBadges';
import { SplashScreen } from '@ionic-native/splash-screen';
import { SettingProvider } from '../providers/setting/setting';
import Swal from 'sweetalert2'
import { WaitersPage } from '../pages/waiters/waiters';
import { PendingTablesPage } from '../pages/pendingTables/pendingTables';
import { PromotionsPage } from '../pages/promotions/promotions';
import { TableOpeningFamily } from '../models/tableOpeningFamily';
import moment from 'moment';
import { Bookings } from '../models/bookings';
import { TakeAwayOpening } from '../models/takeAwayOpening';
import { BatchesProvider } from '../providers/batches/batches';
import { CommonCodeProvider } from '../providers/common-code/common-code';
import { ModalFamilyConfirmationPage } from '../pages/modal-family-confirmation/modal-family-confirmation';
import { TableOpening } from '../models/tableOpening';
import * as Enums from '../app/enums';
import { Subscription } from 'rxjs';
import { GeneralProvider } from '../providers/API/general/general';
import { App } from 'ionic-angular';
import { ConnectionLostPage } from '../pages/connection-lost/connection-lost';
// end import pages

@Component({
  templateUrl: 'app.html',
  queries: {
    nav: new ViewChild('content')
  }
})

export class MyApp {
  public firstLoad: boolean;
  public rootPage: any;
  public nav: any;
  name: string = 'Administracion';
  shownGroup = null;
  allBadges: number;
  mozoStore: any;
  databononac: string;
  bookNonAc: Array<Bookings>;
  booking: Array<Bookings>
  takeAway: Array<TakeAwayOpening>;
  data: string;
  databo: string;
  submenus: Array<{ title: string, icon: any, count: number, component: any }>;
  authenticated = new BehaviorSubject(null);
  public notiSubcriber: any;
  public user: User;
  tableCollection: Array<TableOpeningFamily>;
  superUs: string = "Seleccione Resto";
  public resto: any;
  public restaurant: Store;
  public timerCount = SECONDS_TO_CLOSE_NOTIFICATION;
  public pendingConfirmation: Array<TableOpening>;
  public modalInProcess: boolean;
  private modal: Modal;
  private tableSubjectSubscription: Subscription;
  private connected = true;
  private pageBeforeConnectionLost;
  private paramsBeforeConnectionLost;
  private pinUpMenuState: boolean;
  public pageActivity = {
    title: 'Actividad del Lugar',
    icon: 'ios-home-outline',
    count: 0,
    component: RestoActivityPage
  };
  public pageBook = {
    title: 'Admin. Reservas',
    icon: 'ios-home-outline',
    count: 0,
    component: BookingPage
  };
  public pageOrder = {
    title: 'Ordenes',
    icon: 'ios-home-outline',
    count: 0,
    component: OrderPage
  };
  public pageSearch = {
    title: 'Buscador de Actividad',
    icon: 'ios-home-outline',
    count: 0,
    component: SearchPage
  };
  public pageFinances = {
    title: 'Finanzas',
    icon: 'ios-home-outline',
    count: 0,
    component: HomePage
  };
  public pageMorose = {
    title: 'Mesas Morosas',
    icon: 'ios-home-outline',
    count: 0,
    component: PendingTablesPage
  }
  public pageSettings = {
    title: 'Ajustes de Resto',
    icon: 'ios-home-outline',
    count: 0,
    component: SettingPage
  };
  public pageRefunds = {
    title: 'Devoluciones',
    icon: 'ios-home-outline',
    count: 0,
    component: RefundsPage
  };
  public pagesSubPromos = {
    title: 'Promociones',
    icon: 'ios-home-outline',
    count: 0,
    component: PromotionsPage
  }
  public pageSubMenu = {
    title: 'Platos',
    icon: 'ios-home-outline',
    count: 0,
    component: CategoriesPage
  }
  public pageSubTables = {
    title: 'Mesas',
    icon: 'ios-home-outline',
    count: 0,
    component: TablesPage
  }
  public pageSubCategories = {
    title: 'Categorías',
    icon: 'ios-home-outline',
    count: 0,
    component: CategoriesAdminPage
  };
  public pageSubExtras = {
    title: 'Admin. Extras',
    icon: 'ios-home-outline',
    count: 0,
    component: ExtraPage
  };
  public pageSubUsers = {
    title: 'Gestor de Usuarios',
    icon: 'ios-home-outline',
    count: 0,
    component: WaitersPage
  };

  //public store: Store;
  public pages = [];
  private orderPageNav: Enums.typeOfRestaurant;


  constructor(platform: Platform, statusBar: StatusBar, private splashScreen: SplashScreen, public events: Events,
    public afAuth: AngularFireAuth, public userProvider: UserProvider,
    public notificationProvider: NotificationProvider, public storeProvider: StoreProvider,
    public orderProvider: OrderProvider, public notificationBadgesProvider: NotificationBadgesProvider,
    public tableMovementsProvider: TableMovementsProvider, public bookingProvider: BookingProvider,
    public settingsProvider: SettingProvider, public toastCtrl: ToastController,
    public menu: MenuController, public batchesProvider: BatchesProvider,
    public commonProvider: CommonCodeProvider, public modalCtrl: ModalController, public loadingCtrl: LoadingController,
    public generalProvider: GeneralProvider, private app: App
  ) {
    platform.ready().then(() => {
      this.generalProvider.getServerTime().then(res => {
        this.firstLoad = true;
        statusBar.styleDefault();
        this.settingsProvider.getConstantsOnce();
        // check auth on init
        afAuth.authState.take(1).subscribe(authData => {
          this.checkInternetConection();
          // if user logged in
          if (authData) {
            userProvider.initProviders(authData);
            this.events.subscribe("LogOut", res => {
              Swal({
                type: 'error',
                title: "Error",
                html: "El restaurante asociado a esta cuenta ya no existe" +
                  '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsAccept" type="button" role="button"" class="customSwalBtnRed">' + 'Aceptar' + '</button>',
                showCancelButton: false,
                showConfirmButton: false,
              });
              let btn3 = document.getElementById("btnGiveOptionsAccept");
              btn3.addEventListener("click", (e: Event) => {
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
        })

        // listen for auth change
        userProvider.authenticated.subscribe(user => {
          this.events.subscribe("LogOut", res => {
            Swal({
              type: 'error',
              title: "Error",
              html: "El restaurante asociado a esta cuenta ya no existe" +
                '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsAccept" type="button" role="button"" class="customSwalBtnRed">' + 'Aceptar' + '</button>',
              showCancelButton: false,
              showConfirmButton: false,
            });
            let btn3 = document.getElementById("btnGiveOptionsAccept");
            btn3.addEventListener("click", (e: Event) => {
              Swal.close();
              this.logout();
            });
          });
          if (user == AUTH_ERROR_NO_PERMISSION) {
            Swal({
              type: 'error',
              title: 'Error',
              html: 'No tiene permisos para ingresar. Contacte con un Administrador' +
                '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsAccept" type="button" role="button"" class="customSwalBtnRed">' + 'Aceptar' + '</button>',
              showCancelButton: false,
              showConfirmButton: false,
            });
            let btn3 = document.getElementById("btnGiveOptionsAccept");
            btn3.addEventListener("click", (e: Event) => {
              Swal.close();
            });
            // logout
            this.logout();
          } else if (user) {
            this.user = user;
            this.userProvider.setCurrent(user);
            setInterval(() => {
              this.checkTakeAwayHours();
              this.checkBookingHours();
            }, 5000 * 60);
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
                  title: 'Problema con Base de Datos',
                  html: 'Error al conectarse con la base de datos. Intente más tarde.' +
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
            if (user.isSuperUser) {
              this.pagesBuilder(Enums.userType.admin, true, true, true);
              this.nav.setRoot(SuperLoginPage);
            } else {
              this.userLoginSubscribeNotificationsAndBadges();
              if (user.firstLogin) {
                Swal({
                  type: 'info',
                  title: 'Completar Registro',
                  html: 'Nuevo usuario!? Tomate unos minutos para completar los datos del restaurante!' +
                    '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsAccept" type="button" role="button"" class="customSwalBtnRed">' + 'Aceptar' + '</button>',
                  showCancelButton: false,
                  showConfirmButton: false,
                  allowOutsideClick: false,
                  allowEnterKey: false,
                  allowEscapeKey: false
                });
                let btn3 = document.getElementById("btnGiveOptionsAccept");
                btn3.addEventListener("click", (e: Event) => {
                  this.subNoti();
                  this.nav.setRoot(SettingPage);
                  this.userProvider.setNotFirstLogin(user);
                  Swal.close();
                });
              } else {
                this.nav.setRoot(RestoActivityPage);
              }
            }
            //subscribes normal user to notifications and initializes badges
          } else if (user === false) {
            this.unSubNoti();
            this.nav.setRoot(LoginPage);
          }
        });
      }).catch(() => {
        this.errorSwal('Error de conexión', 'Compruebe su conexión a internet y vuelva a cargar la página');
      })
    });
  }

  userLoginSubscribeNotificationsAndBadges() {
    this.events.subscribe("updateMyBadges", res => {
      this.updateBadge(res);
    });
    this.events.subscribe('GotStore', store => {
      this.pagesBuilder(this.user.userType, store.isResto, !store.disableBookings, store.isTakeAway);
      this.orderProvider.ordersSubject.subscribe(res => {
        if (store.daysSchedule && store.daysSchedule.length > 0) {
          let currentShift = this.orderProvider.getCurrentShift(store);
          let currentShiftBadges = this.orderProvider.getCurrentShiftBadges();
          if (currentShiftBadges && currentShift) {
            this.notificationBadgesProvider.initShiftNotifications(currentShiftBadges, currentShift.open);
          }
        }
      });
    })


    // this.notificationBadgesProvider.badgesSubject.subscribe(badges => {      
    //   // this.pages[this.findIndexOfPage(OrderPage)].count = badges.orderTa + badges.orderTo + badges.orderBook;
    //   // this.pages[this.findIndexOfPage(RestoActivityPage)].count = badges.tableActivity;
    //   // this.pages[this.findIndexOfPage(BookingPage)].count = badges.bookConf + badges.bookCanc;
    // });    
  }

  checkInternetConection() {
    this.commonProvider.setInterval(() => {
      this.generalProvider.getServerTime().then(res => {
        if (!this.connected) {
          debugger;
          if (this.pageBeforeConnectionLost.component.getType() == Enums.PageType.Page) {
            this.nav.push(this.pageBeforeConnectionLost.component, this.paramsBeforeConnectionLost.data);
          } else {
            this.nav.setRoot(this.pageActivity.component);
          }
          this.pinMenu(this.pinUpMenuState);
        }
        this.connected = true;
      })
        .catch(() => {
          if (this.connected) {
            this.pinUpMenuState = this.userProvider.getPinUnPin();
            this.pageBeforeConnectionLost = this.app.getActiveNav().getActive();
            this.paramsBeforeConnectionLost = this.app.getActiveNav().getActive().getNavParams();
            this.events.publish("CloseModal");
            this.nav.setRoot(ConnectionLostPage);
            this.pinMenu(false);
          }
          this.connected = false;
        })
    }, 3000);
  }


  subscribeToMovements() {
    if (this.tableSubjectSubscription) {
      this.tableSubjectSubscription.unsubscribe();
    }
    this.tableSubjectSubscription = this.tableMovementsProvider.tableOpeningSubject.subscribe((tableOpeningsArray) => {
      this.pendingConfirmation = tableOpeningsArray;
      this.filterPendingConfirmation();
      if (!this.modalInProcess && this.pendingConfirmation.length > 0) {
        this.checkPendingConfirmation();
      } else if (this.modalInProcess && this.pendingConfirmation.length == 0) {
        this.modal.dismiss();
      }
    });
  }


  checkTakeAwayHours() {
    this.takeAway = [];
    this.bookingProvider.getAllFutureTakeAways(this.user.storeId, this.takeAway).then(res => {
      let ta: any = res;
      this.takeAway = ta;
      let tanumber = 0;
      this.data = '';
      for (let i = 0; i < this.takeAway.length; i++) {
        let timenow = moment(moment.now()).format('YYYY-MM-DD HH:mm:ss');
        let a = moment(this.takeAway[i].createdAt, 'DD-MM-YYYY HH:mm:ss').format('YYYY-MM-DD HH:mm:ss');
        let ahour = moment(a, 'YYYY-MM-DD HH:mm:ss');
        let dif = ahour.diff(timenow, 'hours');
        if (dif <= 1 && dif >= 0) {
          tanumber = tanumber + 1;
          this.data = 'Tiene' + ' ' + tanumber + ' ' + 'TakeAway/s cercano/s ';
        }
      }
    })
  }

  checkBookingHours() {
    this.booking = [];
    this.bookingProvider.getAllFutureBookings(this.user.storeId).then(res => {
      let book: any = res;
      this.booking = book;
      let bonumber = 0;
      this.databo = '';
      for (let i = 0; i < this.booking.length; i++) {
        let timenow = moment(moment.now()).format('YYYY-MM-DD HH:mm:ss');
        let a = moment(this.booking[i].bookingDate, 'YYYY-MM-DD HH:mm').format('YYYY-MM-DD HH:mm:ss');
        let ahour = moment(a, 'YYYY-MM-DD HH:mm:ss');
        let dif = ahour.diff(timenow, 'hours');
        if (dif <= 1 && dif >= 0) {
          bonumber = bonumber + 1
          this.databo = 'Tiene ' + bonumber + ' ' + 'Reserva/s cercana/s  ';
        }
      }
    })
  }

  checkIfUserAllowsNotifications() {
    this.storeProvider.get(this.user.storeId).take(1).subscribe(resto => {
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
    return this.pages.map(function(page) { return page.component; }).indexOf(pageName);
  }

  //listens for changes in the providers of order,tablemovment, and booking to update notification badge


  updateBadge(x) {
    if (x) {
      this.pages[this.findIndexOfPage(OrderPage)].count = x.orderTa + x.orderTo + x.orderBook;
      this.pages[this.findIndexOfPage(RestoActivityPage)].count = x.tableActivity;
      this.pages[this.findIndexOfPage(BookingPage)].count = x.bookConf + x.bookCanc;
      this.allBadges = this.pages[this.findIndexOfPage(OrderPage)].count + this.pages[this.findIndexOfPage(RestoActivityPage)].count + this.pages[this.findIndexOfPage(BookingPage)].count;
      this.commonProvider.setAllBadges(this.allBadges);
    }
  }

  // subscribe for notifications
  subNoti() {
    let isShowing = false;
    let notiCount = 0;
    let alert;
    // subscribe to notifications
    this.notiSubcriber = this.notificationProvider.all().subscribe(records => {
      // Only listen for new notifcation

      if (records.length > notiCount && !isShowing) {
        isShowing = true;
        // show the notifications
        let timerCountDown = this.timerCount;
        let countdown = setInterval(function() {
          if (timerCountDown > 0) {
            timerCountDown--;
          } else {
            clearInterval(countdown);
            alert.dismiss();
            isShowing = false;
          }
        }, 1000);
        alert = Swal({
          type: 'info',
          title: 'Nueva Orden!',
          html: 'Hay ordenes que han sido creadas' +
            '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsAccept" type="button" role="button"" class="customSwalBtnRed">' + 'Ver Orden' + '</button>' +
            '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsCancel" type="button" role="button" class="customSwalBtnGreen">' + 'Cerrar' + '</button>',
          showCancelButton: false,
          showConfirmButton: false,
          allowOutsideClick: false,
          allowEnterKey: false,
          allowEscapeKey: false
        });
        let btn = document.getElementById("btnGiveOptionsAccept");
        btn.addEventListener("click", (e: Event) => {
          this.nav.setRoot(OrderPage)
          this.notificationProvider.removeAll(records);
          clearInterval(countdown);
          isShowing = false;
          Swal.close();
        });
        let btn2 = document.getElementById("btnGiveOptionsCancel");
        btn2.addEventListener("click", (e: Event) => {
          this.notificationProvider.removeAll(records);
          clearInterval(countdown);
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
    if (page.component.name == 'OrderPage' || page.component.name == 'WaitersPage') {
      this.nav.setRoot(page.component, { restoTypeFormat: this.orderPageNav });
    } else {
      this.nav.setRoot(page.component);
    }
  }

  // logout
  logout() {
    let loader = this.loadingCtrl.create({
      content: 'cerrando sesion...',
    });
    loader.present();
    this.userProvider.logout().then(after => {
      window.location.reload();
    })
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
      html: msg +
        '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsAccept" type="button" role="button"" class="customSwalBtnRed">' + 'Aceptar' + '</button>',
      showCancelButton: false,
      showConfirmButton: false,
    });
    let btn3 = document.getElementById("btnGiveOptionsAccept");
    btn3.addEventListener("click", (e: Event) => {
      Swal.close();
    });
  }

  checkPendingConfirmation() {
    let i = 0;
    let condition = true;
    let to;
    while (condition) {
      to = this.pendingConfirmation[i];
      if (to.confirmationCash) {
        condition = false;
        this.modal = this.modalCtrl.create(ModalFamilyConfirmationPage, { tableOpening: to });
        this.modal.onDidDismiss(data => {
          if (data) {
            this.pendingConfirmation = this.pendingConfirmation.filter(m => {
              return m.id != data.to.id;
            });
          }
          if (this.pendingConfirmation.length > 0) {
            this.checkPendingConfirmation();
          } else {
            this.modalInProcess = false;
          }
        });
        this.modal.present();
        this.modalInProcess = true;
      }
      i++;
      condition = condition && this.pendingConfirmation.length > i;
    }
  }

  filterPendingConfirmation() {
    this.pendingConfirmation = this.pendingConfirmation.filter(m => {
      return m.confirmationCash && !m.cashPaymentConfirmed;
    });
  }

  pagesBuilder(type: Enums.userType, isResto: boolean, hasBookings: boolean, hastA: boolean) {
    this.pages = [];
    this.submenus = [];
    switch (type) {
      case Enums.userType.admin:
        this.submenus.push(this.pageSubMenu);
        if (isResto) {
          this.subscribeToMovements();
          this.pages.push(this.pageActivity);
          this.submenus.push(this.pageSubTables);
          if (hasBookings) {
            if (hastA) {
              this.orderPageNav = Enums.typeOfRestaurant.all;
            } else {
              this.orderPageNav = Enums.typeOfRestaurant.allButTa;
            }
          } else if (hastA) {
            this.orderPageNav = Enums.typeOfRestaurant.allButBook;
          } else {
            this.orderPageNav = Enums.typeOfRestaurant.onlyTo
          }
        } else {
          this.orderPageNav = Enums.typeOfRestaurant.onlyTa;
        }
        this.pages.push(this.pageOrder);
        if (hasBookings)
          this.pages.push(this.pageBook);
        this.pages.push(this.pageSearch);
        this.pages.push(this.pageFinances);
        this.pages.push(this.pageRefunds);
        if (isResto)
          this.pages.push(this.pageMorose);
        this.pages.push(this.pageSettings);
        this.submenus.push(this.pageSubCategories);
        this.submenus.push(this.pageSubExtras);
        this.submenus.push(this.pagesSubPromos);
        this.submenus.push(this.pageSubUsers);
        break;
      case Enums.userType.cahseer:
        if (isResto) {
          this.subscribeToMovements();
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
            this.orderPageNav = Enums.typeOfRestaurant.onlyTo
          }
        } else {
          this.orderPageNav = Enums.typeOfRestaurant.onlyTa;
        }
        this.pages.push(this.pageOrder);
        this.submenus.push(this.pageSubCategories);
        this.submenus.push(this.pageSubExtras);
        break;
      case Enums.userType.waiter:
        if (isResto) {
          this.pages.push(this.pageActivity);
        }
        this.orderPageNav = Enums.typeOfRestaurant.onlyTo;
        this.pages.push(this.pageOrder);
        break;
      default:
        this.submenus.push(this.pageSubMenu);
        if (isResto) {
          this.subscribeToMovements();
          this.pages.push(this.pageActivity);
          this.submenus.push(this.pageSubTables);
          if (hasBookings) {
            if (hastA) {
              this.orderPageNav = Enums.typeOfRestaurant.all;
            } else {
              this.orderPageNav = Enums.typeOfRestaurant.allButTa;
            }
          } else if (hastA) {
            this.orderPageNav = Enums.typeOfRestaurant.allButBook;
          } else {
            this.orderPageNav = Enums.typeOfRestaurant.onlyTo
          }
        } else {
          this.orderPageNav = Enums.typeOfRestaurant.onlyTa;
        }
        this.pages.push(this.pageOrder);
        if (hasBookings)
          this.pages.push(this.pageBook);
        this.pages.push(this.pageSearch);
        this.pages.push(this.pageFinances);
        this.pages.push(this.pageRefunds);
        if (isResto)
          this.pages.push(this.pageMorose);
        this.pages.push(this.pageSettings);
        this.submenus.push(this.pageSubCategories);
        this.submenus.push(this.pageSubExtras);
        this.submenus.push(this.pagesSubPromos);
        this.submenus.push(this.pageSubUsers);
        break;
    }
    this.userProvider.setTypeOfRestaurant(this.orderPageNav);
  }
}
