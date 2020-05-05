import { Component } from '@angular/core';
import { IonicPage, NavController, NavParams, AlertController } from 'ionic-angular';
import { FormGroup, FormBuilder, FormControl, Validators, AbstractControl } from '@angular/forms';
import Swal from 'sweetalert2';
import { UserProvider } from '../../providers/user/user';
import { GeneralProvider } from '../../providers/API/general/general';
import { LoginPage } from '../login/login';
import { PageTypeInterface } from '../interfaces/pageType';
import * as Enums from '../../app/enums';


@Component({
  selector: 'page-resetpassword',
  templateUrl: 'resetpassword.html',
})
export class ResetpasswordPage implements PageTypeInterface{

  resetPasswordForm: FormGroup;
  currentPassword: string;
  newPassword: string;

  constructor(public navCtrl: NavController, public navParams: NavParams, public formBuilder: FormBuilder, 
    public alertCtrl: AlertController, public userProvider: UserProvider, public generalProvider: GeneralProvider,
    public nav: NavController) {
    let passRegex: RegExp = /^(?=.*[A-Z])(?=.*[a-z])\S{8,18}$/;

    this.resetPasswordForm = formBuilder.group({
      'currentPassword' : new FormControl('', Validators.compose([Validators.required])),
      'newPassword' : new FormControl('', Validators.compose([Validators.required, Validators.pattern(passRegex)]))
    });

  }


  forgotPassword(){
    try{
      this.validateForm();
    }
    catch(error){
      let alert = this.alertCtrl.create({
        message: error,
        buttons: ['OK']
      });
      return alert.present();
    }
        Swal({
          title: '¿Solicitar cambio de contraseña?',
          type: 'question',
          html:'<br><br><div class="swalButtonContainer"><button id="btnforgotPasswordCancel" type="button" role="button"" class="customSwalBtnRed">' + 'Cancelar' + '</button>' +
          '<button id="btnforgotPasswordOk" type="button" role="button" class="customSwalBtnGreen" >' + 'Ok' + '</button><br></div>',
          showCancelButton: false,
          showConfirmButton: false,
        });
        let btn = document.getElementById("btnforgotPasswordOk");
        btn.addEventListener("click", (e:Event) => {
          Swal.close();
          this.generalProvider.resetNewPassword(this.currentPassword, this.newPassword)
          Swal({
            type: 'success',
            title: 'Por favor revise su correo.',
            showConfirmButton: false,
            timer: 1200
          });
        this.nav.setRoot(LoginPage);
        });
        let btn2 = document.getElementById("btnforgotPasswordCancel");
        btn2.addEventListener("click", (e:Event) =>  Swal.close());
  }
  validateForm(){
    let controls = this.resetPasswordForm.controls;
    if(this.resetPasswordForm.valid){
      this.newPassword = controls.newPassword.value;
      this.currentPassword = controls.currentPassword.value;
    }
    else if(!controls.newPassword.valid){
      if(controls.newPassword.errors.pattern)
      throw "La contraseña debe tener un largo de 6 a 18 caracteres, al menos una mayúscula y una minúscula";
      if(controls.newPassword.errors.required)
      throw "Ingrese una contraseña";
      if(controls.currentPassword.errors.pattern)
      throw "La contraseña debe tener un largo de 6 a 18 caracteres, al menos una mayúscula y una minúscula";
      if(controls.currentPassword.errors.required)
      throw "Ingrese una contraseña";
    }
  }
  isControlOk(name : string, typeError : string){
    let frmControl: AbstractControl = this.resetPasswordForm.get(name);
    return !frmControl.hasError(typeError);
  }
  wasTouched(name : string){
    let frmControl: AbstractControl = this.resetPasswordForm.get(name);
    return frmControl.touched;
  }

  getType() {
    return Enums.PageType.Page
  }
}
