import { SearchPage } from './../pages/search/search';
import { BillingAutorization } from '../providers/setting/setting';
import { Component } from '@angular/core';
import { Platform, ToastController, MenuController} from 'ionic-angular';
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
import { CategoriesPage } from '../pages/categories/categories';
import { TablesPage } from '../pages/tables/tables';
import { OrderPage } from '../pages/order/order';
import { BookingPage } from '../pages/booking/booking';
import { HomePage } from '../pages/home/home';
import { ExtraPage } from '../pages/extra/extra';
import { RestoActivityPage } from '../pages/restoActivity/restoActivity';
import { LoginPage } from "../pages/login/login";
import { SuperLoginPage } from "../pages/superLogin/superLogin";
import { SettingPage } from '../pages/setting/setting';
import { User } from "../models/user";
import { BehaviorSubject } from "rxjs/BehaviorSubject";
import { Events } from 'ionic-angular';
import { Store } from '../models/store';
import { AvailabilityPage } from '../pages/availability/availability';
import { NotificationBadgesProvider } from '../providers/notificationBadges/notificationBadges';
import { SplashScreen } from '@ionic-native/splash-screen';
import { SettingProvider } from '../providers/setting/setting';
import { RegisterPage } from '../pages/register/register';
import { mercadoPago } from './app.module';
import Swal from 'sweetalert2'
declare let swal: any;
import { WaitersPage } from '../pages/waiters/waiters';
import { PendingTablesPage } from '../pages/pendingTables/pendingTables';
import { PromotionsPage } from '../pages/promotions/promotions';
import { TableOpeningFamily } from '../models/tableOpeningFamily';
import moment from 'moment';
import { Bookings } from '../models/bookings';
import { TakeAwayOpening } from '../models/takeAwayOpening';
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
  mozoStore: any;
  databononac: string;
  bookNonAc: Array<Bookings>;
  booking: Array<Bookings>
  takeAway: Array<TakeAwayOpening>;
  data: string;
  databo: string;
  mainmenus: Array<{title: string, icon:any, count: number, component: any}>;
  submenus: Array<{title: string, icon: any, count: number, component: any}>;
  authenticated = new BehaviorSubject(null);
  public notiSubcriber: any;
  public user: User;
  tableCollection: Array<TableOpeningFamily>;
  superUs: string = "Seleccione Resto";
  public resto: any;
  public restaurant: Store;
  public timerCount = SECONDS_TO_CLOSE_NOTIFICATION;
  public pagesCasheer = [
    {
      title: 'Actividad del Lugar',
      icon: 'ios-home-outline',
      count: 0,
      component: RestoActivityPage
    },
    {
      title: 'Calendario de Restaurante',
      icon: 'ios-home-outline',
      count: 0,
      component: AvailabilityPage
    },
    {
      title: 'Admin. Reservas',
      icon: 'ios-home-outline',
      count: 0,
      component: BookingPage
    },
    {
      title: 'Admin. Mesas',
      icon: 'ios-home-outline',
      count: 0,
      component: TablesPage
    },
    {
      title: 'Admin. Extras',
      icon: 'ios-home-outline',
      count: 0,
      component: ExtraPage
    },
    {
      title: 'Ordenes',
      icon: 'ios-home-outline',
      count: 0,
      component: OrderPage
    },
    // import menu
  ];
  public pagesAdmin = [
    {
      title: 'Actividad del Lugar',
      icon: 'ios-home-outline',
      count: 0,
      component: RestoActivityPage
    },
    /* {
      title: 'Finanzas',
      icon: 'ios-home-outline',
      count: 0,
      component: HomePage
    }, */
    {
      title: 'Buscador',
      icon: 'ios-home-outline',
      count: 0,
      component: SearchPage
    },
    {
      title: 'Ordenes',
      icon: 'ios-home-outline',
      count: 0,
      component: OrderPage
    },
    {
      title: 'Reservas',
          icon: 'ios-home-outline',
          count: 0,
          component: BookingPage
    },
    {
      title: 'Mesas Morosas',
      icon: 'ios-home-outline',
      count: 0,
      component: PendingTablesPage
    },
    {
      title: 'Ajustes de Resto',
      icon: 'ios-home-outline',
      count: 0,
      component: SettingPage
    },
    // import menu
  ];
  public pagesWaiter = [
    {
      title: 'Actividad del Lugar',
      icon: 'ios-home-outline',
      count: 0,
      component: RestoActivityPage
    },
    {
      title: 'Ordenes',
      icon: 'ios-home-outline',
      count: 0,
      component: OrderPage
    },
    // import menu
  ];

  //public store: Store;
  public pages = [];

  constructor(platform: Platform, statusBar: StatusBar, private splashScreen: SplashScreen, public events: Events,
    public afAuth: AngularFireAuth, public userProvider: UserProvider,
    public notificationProvider: NotificationProvider, public storeProvider: StoreProvider,
    public orderProvider: OrderProvider, public notificationBadgesProvider: NotificationBadgesProvider,
    public tableMovementsProvider: TableMovementsProvider, public bookingProvider: BookingProvider,
    public settingsProvider: SettingProvider, public toastCtrl: ToastController,
    public menu: MenuController
) {

      this.mainmenus = [
        {
          title: 'Administrador',
          component: '',
          icon: 'ios-home-outline',
          count: 0
        }
      ];
      this.submenus =[
        {
          title: 'Platos',
          icon: 'ios-home-outline',
          count: 0,
          component: CategoriesPage
        },
        {
          title: 'Mesas',
          icon: 'ios-home-outline',
          count: 0,
          component: TablesPage
        },
        {
          title: 'Extras',
          icon: 'ios-home-outline',
          count: 0,
          component: ExtraPage
        },
        {
          title: 'Mozos',
          icon: 'ios-home-outline',
          count: 0,
          component: WaitersPage
        },
        {
          title: 'Promociones',
          icon: 'ios-home-outline',
          count: 0,
          component: PromotionsPage
        },
        {
          title: 'Calendario de Restaurante',
          icon: 'ios-home-outline',
          count: 0,
          component: AvailabilityPage
        }
      ];
    platform.ready().then(() => {
      

      this.firstLoad = true;
      statusBar.styleDefault();
      // check auth on init
      afAuth.authState.take(1).subscribe(authData => {
        // if user logged in
        if (authData) {
          userProvider.initProviders(authData);
        } else {
          this.nav.setRoot(LoginPage);
        }
      });
      events.subscribe('superName', (storeName) =>{
        this.superUs = storeName;
        console.log('storeName', this.superUs);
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
          this.userProvider.logout();
        } else if (user) {
          this.user = user;
          this.userProvider.setCurrent(user);
          this.settingsProvider.setTestingEnvironment(user.testingUser);
          console.log("es admin posta ", this.user.isSuperUser);
          setInterval(() =>{
            this.checkTakeAwayHours();
            this.checkBookingHours();
            this.checkBookingNonAccepted();
          }, 5000 * 60);
          console.log(this.databo);
          this.settingsProvider.adminStatus();
          if(user){
            this.tableMovementsProvider.getLastUpdated(this.user.storeId).subscribe(a =>{
              if(a && a.length > 0){
                for(let table of a){
                  if(table.waiterNeeded == true){
                    this.presentMozoToast();
                  }
                }
              }
            });
          }
          events.subscribe('restostatus', (restostatus) => {
            if (restostatus == false) {
              this.userProvider.logout();
              this.user = null;
              this.restaurant = null;
              this.resto = null;
              this.nav.push(LoginPage);
              Swal({
                type: 'info',
                title: 'Problema con Base de Datos',
                html: 'Error al conectarse con la base de datos. Intente mas tarde.' +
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
            this.pages = this.pagesAdmin;
            this.nav.setRoot(SuperLoginPage);
          } else {
            this.userLoginSubscribeNotificationsAndBadges();
            if (this.user.type == "Mozo") {
              this.pages = this.pagesWaiter;
            } else if(this.user.type == "Cajero"){
              this.pages = this.pagesCasheer;
            } else {
              this.pages = this.pagesAdmin;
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
              }else{
                this.nav.setRoot(RestoActivityPage);
              }
              this.nav.setRoot(RestoActivityPage);
            }
            this.nav.setRoot(RestoActivityPage);
            //subscribes normal user to notifications and initializes badges
            this.events.subscribe('mercadopago', (res) => {
              const status: BillingAutorization = res;
              if (status == BillingAutorization.AUTORIZATION_DENIED) {
                Swal({
                  allowOutsideClick: false,
                  html: "<img src='../assets/img/logomp.svg'><p style='font-size:20px'>Por favor, recuerda otorgarnos permisos de pago en Mercado Pago</p>",
                  backdrop: "rgb(0, 158, 227)"
                }).then(() => {
                  this.nav.setRoot(SettingPage);
                });
              }
            });
          }
        } else if (user === false) {
          this.unSubNoti();
          this.nav.setRoot(LoginPage);
        }
      });
    });
  }

  presentMozoToast(){
    let toasta = this.toastCtrl.create({
      message: 'Usuario ha solicitado mozo',
      position: 'bottom',
      showCloseButton: true,
      closeButtonText: 'Ver Detalles',
      cssClass: 'customToast',
    });
    toasta.onDidDismiss(() =>{
      this.nav.push(RestoActivityPage);
    });
    toasta.present();
  }

  userLoginSubscribeNotificationsAndBadges() {
    this.events.subscribe("updateMyBadges", res => {
      this.updateBadge(res);
    });
  }


  checkTakeAwayHours(){
    this.takeAway = [];
    this.bookingProvider.getAllFutureTakeAways(this.user.storeId, this.takeAway).then(res =>{
      let ta: any = res;
      this.takeAway = ta;
      let tanumber = 0;
      this.data = '';
      for(let i=0; i<this.takeAway.length; i++){
        let timenow = moment(moment.now()).format('YYYY-MM-DD HH:mm:ss');
        let a = moment(this.takeAway[i].createdAt,'DD-MM-YYYY HH:mm:ss').format('YYYY-MM-DD HH:mm:ss');
        let ahour = moment(a, 'YYYY-MM-DD HH:mm:ss');
        let dif = ahour.diff(timenow, 'hours');
        if(dif <= 1 && dif >= 0){
          tanumber = tanumber + 1;
          this.data = 'Tiene' + ' ' +  tanumber + ' ' + 'TakeAway/s cercano/s ';
        }
      }
    })
  }

  checkBookingHours(){
    this.booking = [];
    this.bookingProvider.getAllFutureBookings(this.user.storeId, this.booking).then(res =>{
      let book: any = res;
      this.booking = book;
      let bonumber = 0;
      this.databo = '';
      for(let i=0; i<this.booking.length; i++){
        let timenow = moment(moment.now()).format('YYYY-MM-DD HH:mm:ss');
        let a = moment(this.booking[i].bookingDate,'YYYY-MM-DD HH:mm').format('YYYY-MM-DD HH:mm:ss');
        let ahour = moment(a, 'YYYY-MM-DD HH:mm:ss');
        let dif = ahour.diff(timenow, 'hours');
        if(dif <= 1 && dif >= 0){
          bonumber = bonumber + 1
            this.databo = 'Tiene ' + bonumber + ' ' + 'Reserva/s cercana/s  ';
        }
      }
    })
  }

  checkBookingNonAccepted(){
    this.bookNonAc = [];
    this.bookingProvider.getNotAcceptedBookings(this.user.storeId, this.bookNonAc).then(res =>{
      let bookn: any = res;
      this.bookNonAc = bookn;
      let bnonnumber = 0;
      this.databononac = '';
      for(let i=0; i<this.bookNonAc.length; i++){
          bnonnumber = bnonnumber + 1;
            this.databononac = 'Tiene ' + bnonnumber + ' ' + 'Reserva/s para aceptar  ';
      }
    })
    let toast =  this.toastCtrl.create({
      message: this.databo +  this.data + this.databononac,
      cssClass: 'customToast',
      position: 'top'
    });
    toast.present();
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
    return this.pages.map(function (page) { return page.component; }).indexOf(pageName);
  }

  //listens for changes in the providers of order,tablemovment, and booking to update notification badge


  updateBadge(x) {
    this.pages[this.findIndexOfPage(OrderPage)].count = x.orderTa + x.orderTo + x.orderBook;
    this.pages[this.findIndexOfPage(RestoActivityPage)].count = x.tableActivity;
    this.pages[this.findIndexOfPage(BookingPage)].count = x.bookNew + x.bookConf + x.bookCanc;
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
        let countdown = setInterval(function () {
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
        btn2.addEventListener("click", (e: Event) =>{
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
      this.notificationBadgesProvider.resetBadge('tableActivity')
      page.count = 0;
    } 
    // este ELSE hay que borrarlo cuando en el admin de reservas se agrupe por tipo
    else if (page == this.pages[this.findIndexOfPage(BookingPage)]) {
      this.notificationBadgesProvider.resetBadge('bookNew')
      this.notificationBadgesProvider.resetBadge('bookConf')
      this.notificationBadgesProvider.resetBadge('bookCanc')
      page.count = 0;
    }
    
    this.nav.setRoot(page.component);
  }

  // logout
  logout() {
    this.userProvider.logout();

    this.nav.setRoot(LoginPage);
    window.location.reload();
  }
  turnSound(value){
    this.user.activeSound = value;
    this.userProvider.setOnOffSound(value);
  }
}
