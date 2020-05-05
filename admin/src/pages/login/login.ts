import { Component } from '@angular/core';
import { Events, NavController } from 'ionic-angular';
import { UserProvider } from "../../providers/user/user";
import { LoadingProvider } from "../../providers/loading/loading";
import Swal from 'sweetalert2';
import { ModalforgotpasswordPage } from '../modalforgotpassword/modalforgotpassword';
import { PageTypeInterface } from '../interfaces/pageType';
import * as Enums from '../../app/enums';

@Component({
  selector: 'page-login',
  templateUrl: 'login.html'
})
export class LoginPage implements PageTypeInterface{
  email: any;
  password: any;
  pinMenu: boolean;

  constructor(public userProvider: UserProvider, public loadingProvider: LoadingProvider,public events:Events,
    public nav: NavController) {
      this.pinMenu = this.userProvider.getPinUnPin();
    this.events.subscribe("pinUnPin", value => {
      this.pinMenu = value;
    });
  }
  resetPassword(){
    this.nav.push(ModalforgotpasswordPage);
  }
  // login and go to home page
  login() {
    if (!this.email || !this.password) {
      Swal({
        type: 'info',
        title: 'Error',
        html: 'Por favor ingresa usuario y contraseña' +
          '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsAccept" type="button" role="button"" class="customSwalBtnRed">' + 'Aceptar' + '</button>',
        showCancelButton: false,
        showConfirmButton: false,
      });
      let btn3 = document.getElementById("btnGiveOptionsAccept");
      btn3.addEventListener("click", (e: Event) => {
        Swal.close();
      });
    }

    this.loadingProvider.present('Ingresando...');

    this.userProvider.login(this.email, this.password).subscribe(authData => {
      this.loadingProvider.dismiss();
    }, error => {
      this.loadingProvider.dismiss();
      Swal({
        type: 'info',
        title: 'Error',
        html: "El correo electrónico y la contraseña que ingresaste no coiniciden con nuestros registros. Por favor,  revisa e inténtalo de nuevo." +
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
  getType() {
    return Enums.PageType.Page
  }

}
