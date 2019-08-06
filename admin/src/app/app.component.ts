import { BillingAutorization } from './../providers/setting/setting';
import { Component } from '@angular/core';
import { Platform, AlertController } from 'ionic-angular';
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
import { PruebaPage } from '../pages/prueba/prueba';
import { mercadoPago } from './app.module';
import Swal from 'sweetalert2'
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
  authenticated = new BehaviorSubject(null);
  public notiSubcriber: any;
  public user: User;
  public resto: any;
  public restaurant: Store;
  public timerCount = SECONDS_TO_CLOSE_NOTIFICATION;

  //public store: Store;
  public pages = [
    {
      title: 'Actividad del Lugar',
      icon: 'ios-home-outline',
      count: 0,
      component: RestoActivityPage
    },
    {
      title: 'Finanzas',
      icon: 'ios-home-outline',
      count: 0,
      component: HomePage
    },
    {
      title: 'Calendario de Restaurante',
      icon: 'ios-home-outline',
      count: 0,
      component: AvailabilityPage
    },
    {
      title: 'Admin. Platos',
      icon: 'ios-home-outline',
      count: 0,
      component: CategoriesPage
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
    {
      title: 'Ajustes',
      icon: 'ios-home-outline',
      count: 0,
      component: SettingPage
    },
    // import menu
  ];

  constructor(platform: Platform, statusBar: StatusBar,private splashScreen: SplashScreen, public alertCtrl: AlertController,public events: Events,
              public afAuth: AngularFireAuth, public userProvider: UserProvider,
              public notificationProvider: NotificationProvider,public storeProvider: StoreProvider,
              public orderProvider: OrderProvider,public notificationBadgesProvider: NotificationBadgesProvider,
              public tableMovementsProvider: TableMovementsProvider,public bookingProvider: BookingProvider,
              public settingsProvider: SettingProvider) {

    platform.ready().then(() => {
      // Okay, so the platform is ready and our plugins are available.
      // Here you can do any higher level native things you might need.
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
          // user has no admin permission
          let alert = this.alertCtrl.create({
            title: 'Error',
            subTitle: AUTH_ERROR_NO_PERMISSION,
            buttons: ['OK']
          });
          alert.present();
          // logout
          this.userProvider.logout();
        } else if (user) {
          this.user = user;
          console.log("es admin posta ", this.user.isSuperUser);
          if (user.isSuperUser){
            this.settingsProvider.adminStatus();
            events.subscribe('restostatus', (restostatus) =>{
              if(restostatus == false){
                this.userProvider.logout();
                this.user = null;
              this.restaurant = null;
              this.resto = null;
              this.nav.push(LoginPage);
                Swal.fire({
                  type: 'info',
                  title: 'Problema con Base de Datos' ,
                  html: 'Error al conectarse con la base de datos. Intente mas tarde.'+
                  '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsAccept" type="button" role="button"" class="customSwalBtnRed">' + 'Aceptar' + '</button>',
                  showCancelButton: false,
                  showConfirmButton: false,
                });
                let btn3 = document.getElementById("btnGiveOptionsAccept");
                btn3.addEventListener("click", (e:Event) => {
                  Swal.close();
                });
              }
              else{
                this.nav.setRoot(SuperLoginPage);
              }
            });

          }
          else{
            if(user.firstLogin){
              this.settingsProvider.adminStatus();
              events.subscribe('restostatus', (restostatus) =>{
                if(restostatus == false){
                  this.userProvider.logout();
                  this.user = null;
                this.restaurant = null;
                this.resto = null;
                this.nav.push(LoginPage);
                  Swal.fire({
                    type: 'info',
                    title: 'Problema con Base de Datos' ,
                    html: 'Error al conectarse con la base de datos. Intente mas tarde.'+
                    '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsAccept" type="button" role="button"" class="customSwalBtnRed">' + 'Aceptar' + '</button>',
                    showCancelButton: false,
                    showConfirmButton: false,
                  });
                  let btn3 = document.getElementById("btnGiveOptionsAccept");
                  btn3.addEventListener("click", (e:Event) => {
                    Swal.close();
                  });
                }
                else{
                  let alert = this.alertCtrl.create({
                    title: 'Completar Registro',
                    subTitle: 'Nuevo usuario!? Tomate unos minutos para completar los datos del restaurante!',
                    buttons: [
                      {
                        text: 'OK',
                        handler: data => {
                          this.subNoti();
                          this.nav.setRoot(SettingPage);
                          this.userProvider.setNotFirstLogin(user);
                        }
                      }
                    ]
                  });
                  alert.present();
                }
              });
            }
            this.settingsProvider.adminStatus();
            events.subscribe('restostatus', (restostatus) =>{
              if(restostatus == false){
                this.userProvider.logout();
                this.user = null;
                this.restaurant = null;
                this.resto = null;
                this.nav.push(LoginPage);
                Swal.fire({
                  type: 'info',
                  title: 'Problema con Base de Datos' ,
                  html: 'Error al conectarse con la base de datos. Intente mas tarde.'+
                  '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsAccept" type="button" role="button"" class="customSwalBtnRed">' + 'Aceptar' + '</button>',
                  showCancelButton: false,
                  showConfirmButton: false,
                });
                let btn3 = document.getElementById("btnGiveOptionsAccept");
                btn3.addEventListener("click", (e:Event) => {
                  Swal.close();
                });
              }
              else{
                this.userLoginSubscribeNotificationsAndBadges();
                this.nav.setRoot(RestoActivityPage);
              }
            });
              //subscribes normal user to notifications and initializes badges
          }

          this.events.subscribe('mercadopago', (res) => {
            const status: BillingAutorization = res;
            if (status == BillingAutorization.AUTORIZATION_DENIED) {
              Swal.fire({
                allowOutsideClick : false,
                html : "<img src='../assets/img/logomp.svg'><p style='font-size:20px'>Por favor, recuerda otorgarnos permisos de pago en Mercado Pago</p>",
                backdrop : "rgb(0, 158, 227)"
              }).then(()=> {
                this.nav.setRoot(SettingPage);
              });
            }
          });

        } else if (user === false) {
          this.unSubNoti();
          this.nav.setRoot(LoginPage);
        }
      });
    });
  }

  userLoginSubscribeNotificationsAndBadges(){
    this.events.subscribe("updateMyBadges", res => {
      this.updateBadge(res);
    });
  }

  checkIfUserAllowsNotifications(){
    this.storeProvider.get(this.user.storeId).take(1).subscribe(resto => {
       this.resto = resto;
      if(this.resto.allowNotifications){
           this.subNoti();
       }else{
           this.unSubNoti();
       }
    });
  }

// returns the index of the menu page
  findIndexOfPage(pageName){
    return this.pages.map(function(page) {return page.component; }).indexOf(pageName);
  }

//listens for changes in the providers of order,tablemovment, and booking to update notification badge


  updateBadge(x){
    this.pages[this.findIndexOfPage(OrderPage)].count = x.orderTa + x.orderTo + x.orderBook;
    this.pages[this.findIndexOfPage(RestoActivityPage)].count= x.tableActivity;
    this.pages[this.findIndexOfPage(BookingPage)].count= x.bookings;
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

        alert = this.alertCtrl.create({
          title: 'Nueva Orden!',
          subTitle: 'Hay ordenes que han sido creadas.',
          buttons: [
            {
              text: 'Ver Orden',
              handler: data => {
                this.nav.setRoot(OrderPage);
                // remove this notifications
                this.notificationProvider.removeAll(records);
                clearInterval(countdown);
                isShowing = false;
              }
            },
            {
              text: 'Cerrar',
              handler: data => {
                this.notificationProvider.removeAll(records);
                clearInterval(countdown);
                isShowing = false;
              }
            }
          ]
        });
        alert.present();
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

    if(page==this.pages[this.findIndexOfPage(RestoActivityPage)]){
      this.notificationBadgesProvider.resetActivity()
      page.count = 0;
    }else  if(page==this.pages[this.findIndexOfPage(BookingPage)]){
      this.notificationBadgesProvider.resetBookings();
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
}