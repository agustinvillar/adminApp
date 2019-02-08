import { Component } from '@angular/core';
import { Platform, AlertController } from 'ionic-angular';
import { ViewChild } from '@angular/core';
import { StatusBar } from '@ionic-native/status-bar';
import { SplashScreen } from '@ionic-native/splash-screen';
import { AUTH_ERROR_NO_PERMISSION, SECONDS_TO_CLOSE_NOTIFICATION } from "../providers/constants";


// import providers
import { AngularFireAuth } from "angularfire2/auth/auth";
import { NotificationProvider } from "../providers/notification/notification";
import { UserProvider } from "../providers/user/user";
import { StoreProvider } from "../providers/store/store";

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
// end import pages
@Component({
  templateUrl: 'app.html',
  queries: {
    nav: new ViewChild('content')
  }
})

export class MyApp {

  public rootPage: any;
  public nav: any;
  public notiSubcriber: any;
  public user: User;
  public resto: any;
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

  constructor(platform: Platform, statusBar: StatusBar, splashScreen: SplashScreen, public alertCtrl: AlertController,
              public afAuth: AngularFireAuth, public userProvider: UserProvider,
              public notificationProvider: NotificationProvider,public storeProvider: StoreProvider) {

    platform.ready().then(() => {

      // Okay, so the platform is ready and our plugins are available.
      // Here you can do any higher level native things you might need.
      statusBar.styleDefault();
      splashScreen.hide();
      // check auth on init
      afAuth.authState.take(1).subscribe(authData => {
        // if user logged in
        if (authData) {
          userProvider.initProviders(authData);
        } else {
          this.nav.setRoot(LoginPage);
        }
      });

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
            this.nav.setRoot(SuperLoginPage);
          }
          else{
            if(user.firstLogin){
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
            this.subNoti();
            this.nav.setRoot(RestoActivityPage);
          }

        } else if (user === false) {
          this.unSubNoti();
          this.nav.setRoot(LoginPage);
        }
      });
    });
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
    this.nav.setRoot(page.component);
  }

  // logout
  logout() {
    this.userProvider.logout();

    this.nav.setRoot(LoginPage);
    window.location.reload();
  }
}
