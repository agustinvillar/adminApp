import { Component } from '@angular/core';
import { Events, IonicPage, NavController } from 'ionic-angular';
import Swal from 'sweetalert2';
import { LoadingProvider } from '../../providers/loading/loading';
import { UserProvider } from '../../providers/user/user';
import { ModalforgotpasswordPage } from '../modalforgotpassword/modalforgotpassword';

@IonicPage()
@Component({
  selector: 'page-login',
  templateUrl: 'login.html',
})
export class LoginPage {
  email: any;
  password: any;

  constructor(
    public userProvider: UserProvider,
    public loadingProvider: LoadingProvider,
    public events: Events,
    public nav: NavController
  ) {}

  resetPassword() {
    this.nav.push(ModalforgotpasswordPage);
  }
  // login and go to home page
  login() {
    if (this.formIsValid()) {
      this.loadingProvider.present('Ingresando ...');
      this.userProvider.login(this.email, this.password).subscribe(
        (authData) => {
          this.loadingProvider.dismiss();
        },
        (error) => {
          this.loadingProvider.dismiss();
          Swal({
            type: 'info',
            title: 'Error',
            html:
              'El correo electrónico y la contraseña que ingresaste no coiniciden con nuestros registros. Por favor, revisa e inténtalo de nuevo.' +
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
      );
    }
  }

  formIsValid(): boolean {
    if (
      (!this.email || this.email == '') &&
      (this.password == '' || !this.password)
    ) {
      this.showErrorMessage('Por favor ingresa usuario y contraseña');
      return false;
    } else if (!this.email || this.email == '') {
      this.showErrorMessage('El email no puede ser vacío');
      return false;
    } else if (this.password == '' || !this.password) {
      this.showErrorMessage('La contraseña no puede ser vacía');
      return false;
    }
    return true;
  }

  showErrorMessage(message: string) {
    Swal({
      type: 'info',
      title: 'Error',
      html:
        message +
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
}
