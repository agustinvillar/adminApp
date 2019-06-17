import { Component } from '@angular/core';
import { NavController, AlertController } from 'ionic-angular';
import { RegisterPage } from "../register/register";
import { UserProvider } from "../../providers/user/user";
import { LoadingProvider } from "../../providers/loading/loading";


/*
 Generated class for the LoginPage page.

 See http://ionicframework.com/docs/v2/components/#navigation for more info on
 Ionic pages and navigation.
 */
@Component({
  selector: 'page-login',
  templateUrl: 'login.html'
})
export class LoginPage {
  email: any;
  password: any;

  constructor(public nav: NavController, public alertCtrl: AlertController,
              public userProvider: UserProvider, public loadingProvider: LoadingProvider) {
  }

  // login and go to home page
  login() {
    if (!this.email || !this.password) {
      let alert = this.alertCtrl.create({
        message: 'Por favor ingresa usuario y contraseña',
        buttons: ['OK']
      });
      return alert.present();
    }

    this.loadingProvider.present('Ingresando...');

    this.userProvider.login(this.email, this.password).subscribe(authData => {
      this.loadingProvider.dismiss();
    }, error => {
      this.loadingProvider.dismiss();
      let alert = this.alertCtrl.create({
        message: "El correo electrónico y la contraseña que ingresaste no coinciden con nuestros registros. Por favor, revisa e inténtalo de nuevo.",
        buttons: ['OK']
      });
      alert.present();
    });
  }

  // go to register page
  register() {
    this.nav.setRoot(RegisterPage);
  }

}
