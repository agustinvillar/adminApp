import { Component } from '@angular/core';
import { IonicPage, NavController, NavParams, AlertController, ViewController, Events } from 'ionic-angular';
import { FormGroup, FormBuilder, FormControl, Validators, AbstractControl } from '@angular/forms';
import { UserProvider } from '../../providers/user/user';
import { GeneralProvider } from '../../providers/API/general/general';
import Swal from 'sweetalert2';
import { LoginPage } from '../login/login';
import { RegisterPage } from '../register/register';
import { ModalPage } from '../abstracts/modal';
import { PageTypeInterface } from '../interfaces/pageType';
import * as Enums from '../../app/enums';


@Component({
  selector: 'page-modalforgotpassword',
  templateUrl: 'modalforgotpassword.html',
})
export class ModalforgotpasswordPage extends ModalPage implements PageTypeInterface{

  email: string;
  newPassword: string;
  newPasswordRepeat: string;
  loginForm: FormGroup;

  constructor(public userProvider: UserProvider,
    public nav: NavController, public formBuilder: FormBuilder, public alertCtrl: AlertController,
    public generalProvider: GeneralProvider, public viewCtrl: ViewController,
    public events: Events) {
    super(viewCtrl, events)
    let emailRexExp: RegExp = /^(([^<>()\[\]\\.,;:\s@"]+(\.[^<>()\[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
    let passRegex: RegExp = /^(?=.*[A-Z])(?=.*[a-z])\S{8,18}$/;
    this.loginForm = formBuilder.group({
      'email': new FormControl('', Validators.compose([Validators.required, Validators.pattern(emailRexExp)])),
      'newPassword': new FormControl('', Validators.compose([Validators.required, Validators.pattern(passRegex)])),
      'newPasswordRepeat': new FormControl('', Validators.compose([Validators.required])),
    });
  }
  forgotPassword() {
    try {
      this.validateForm();
    }
    catch (error) {
      let alert = this.alertCtrl.create({
        message: error,
        buttons: ['OK']
      });
      return alert.present();
    }
    if (this.email) {
      this.userProvider.isEmailUsed(this.email).then(() => {
        Swal({
          title: '¿Solicitar cambio de contraseña?',
          type: 'question',
          html: '<br><br><div class="swalButtonContainer"><button id="btnforgotPasswordCancel" type="button" role="button"" class="customSwalBtnRed">' + 'Cancelar' + '</button>' +
            '<button id="btnforgotPasswordOk" type="button" role="button" class="customSwalBtnGreen" >' + 'Ok' + '</button><br></div>',
          showCancelButton: false,
          showConfirmButton: false,
        });
        let btn = document.getElementById("btnforgotPasswordOk");
        btn.addEventListener("click", (e: Event) => {
          Swal.close();
          this.generalProvider.resetPassword(this.email, this.newPassword)
          Swal({
            type: 'success',
            title: 'Por favor revise su correo.',
            showConfirmButton: false,
            timer: 1200
          });
          this.nav.setRoot(LoginPage);
        });
        let btn2 = document.getElementById("btnforgotPasswordCancel");
        btn2.addEventListener("click", (e: Event) => Swal.close());

      }).catch(() => {
        Swal({
          title: 'Su correo no está registrado',
          html: "¿Desea crear una cuenta nueva?" +
            '<br><br><div class="swalButtonContainer"><button id="btnNewAccCancel" type="button" role="button"" class="customSwalBtnRed">' + 'Cancelar' + '</button>' +
            '<button id="btnNewAccOk" type="button" role="button" class="customSwalBtnGreen" >' + 'Crear cuenta' + '</button><br></div>',
          type: 'warning',
          showCancelButton: false,
          showConfirmButton: false,
        });


        let btn = document.getElementById("btnNewAccOk");
        btn.addEventListener("click", (e: Event) => {
          Swal.close();
          this.nav.setRoot(RegisterPage);
        });
        let btn2 = document.getElementById("btnNewAccCancel");
        btn2.addEventListener("click", (e: Event) => Swal.close());
      });
    } else {
      Swal({
        title: 'Por favor ingrese su correo.',
        type: 'warning',
        showConfirmButton: true,
        reverseButtons: true,
        cancelButtonColor: '#f14c13',
        confirmButtonColor: '#4abdac',
        confirmButtonText: 'Ok',
      });
    }
  }
  validateForm() {
    let controls = this.loginForm.controls;
    if (this.loginForm.valid) {
      this.email = controls.email.value;
      this.newPassword = controls.newPassword.value
      this.newPasswordRepeat = controls.newPasswordRepeat.value;
      if (this.newPassword != this.newPasswordRepeat) {
        throw "Las contraseñas no coinciden";
      }
    } else if (!controls.email.valid) {
      throw "El correo no es válido.";
    } else if (!controls.newPassword.valid) {
      if (controls.newPassword.errors.pattern)
        throw "La contraseña debe tener un largo de 6 a 18 caracteres, al menos una mayúscula y una minúscula";
      if (controls.newPassword.errors.required)
        throw "Ingrese una contraseña";
    }
  }
  isControlOk(name: string, typeError: string) {
    let frmControl: AbstractControl = this.loginForm.get(name);
    return !frmControl.hasError(typeError);
  }
  wasTouched(name: string) {
    let frmControl: AbstractControl = this.loginForm.get(name);
    return frmControl.touched;
  }

  getType() {
    return Enums.PageType.Modal
  }
}
