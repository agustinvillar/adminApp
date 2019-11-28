import { Component, ViewChild } from '@angular/core';
import { NavController, NavParams, Navbar, Events } from 'ionic-angular';
import { HomePage } from "../home/home";
import { LoginPage } from "../login/login";
import { UserProvider } from "../../providers/user/user";
import { LoadingProvider } from "../../providers/loading/loading";
import * as firebase from 'firebase';
import { StoreProvider } from '../../providers/store/store';
import { WaitersPage } from '../waiters/waiters';
import { Store } from '../../models/store';
import { SettingProvider } from '../../providers/setting/setting';
import { User } from '../../models/user';
import { FormBuilder, Validators, FormControl, FormGroup, AbstractControl } from '@angular/forms';
import Swal from 'sweetalert2';
import { LogProvider } from '../../providers/log/log';


/*
 Generated class for the LoginPage page.

 See http://ionicframework.com/docs/v2/components/#navigation for more info on
 Ionic pages and navigation.
 */
@Component({
  selector: 'page-register',
  templateUrl: 'register.html',
})
export class RegisterPage {
  @ViewChild(Navbar) navBar: Navbar;
  storeName: string;
  email: string;
  password: string;
  confirmPassword: string;
  userType: string;
  photo: string;
  store: Store;
  currentUser: User;
  userTypes: String[];
  selectedUserType: string;
  userToEdit: User;
  registerForm: FormGroup;
  pinMenu: boolean;


  constructor(public nav: NavController, public userProvider: UserProvider,
    public loadingProvider: LoadingProvider, public navParams: NavParams, public storeProvider: StoreProvider,
    public settingsProvider: SettingProvider, public formBuilder: FormBuilder, public events: Events, public logProvider: LogProvider) {
    this.pinMenu = this.userProvider.getPinUnPin();
    this.events.subscribe("pinUnPin", value => {
      this.pinMenu = value;
    });
    let emailPattern: RegExp = /^(([^<>()\[\]\\.,;:\s@"]+(\.[^<>()\[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
    let namePattern: RegExp = /^(([a-zA-Z]+)([ ]+)?)+$/;

    this.userProvider.getCurrent().take(1).subscribe(res => {
      this.currentUser = res;
    })
    this.userType = this.navParams.get('userType');
    this.userToEdit = this.navParams.get('edit');
    if (this.userToEdit) {
      this.email = this.userToEdit.email;
      this.storeName = this.userToEdit.name;
      this.userType = this.userToEdit.type;
    } else {
      this.email = "";
      this.storeName = "";
    }
    if (this.userType) {
      this.store = this.storeProvider.getCurrent();
      this.settingsProvider.getUserTypes().take(1).subscribe(res => {
        this.userTypes = res.types;
        if (this.userToEdit) {
          this.selectedUserType = this.userToEdit.type;
        } else {
          this.selectedUserType = "Mozo";
        }
      });
    }
    if (this.userToEdit) {
      this.registerForm = formBuilder.group({
        'name': new FormControl(this.storeName, Validators.compose([Validators.required, Validators.minLength(5), Validators.maxLength(50), Validators.pattern(namePattern)])),
        'email': new FormControl(this.userToEdit.email, Validators.compose([Validators.pattern(emailPattern), Validators.required])),
      }, {
          updateOn: 'submit'
        });
    } else {
      this.registerForm = formBuilder.group({
        'email': new FormControl(this.email, Validators.compose([Validators.pattern(emailPattern), Validators.required])),
        'password': new FormControl('', Validators.required),
        'confirmPassword': new FormControl('', Validators.required),
        'name': new FormControl(this.storeName, Validators.compose([Validators.required, Validators.minLength(5), Validators.maxLength(50), Validators.pattern(namePattern)])),
      }, {
          updateOn: 'submit'
        });
    }

    this.photo = "../../assets/img/default-thumbnail.jpg";
  }

  // nav back button action
  ionViewDidEnter() {
    this.navBar.backButtonClick = () => {
      Swal({
        type: 'warning',
        title: '¡Atención!',
        html: '<div class="swalButtonContainer">'
          + '<h6>Si regresa los cambios no se guardarán.</h6>'
          + '<button id="btnGiveOptionsAccept" type="button" role="button"" class="customSwalBtnRed">'
          + 'Confirmar' + '</button>'
          + '<button id="btnGiveOptionsCancel" type="button" role="button"" class="customSwalBtnGreen">'
          + 'Cancelar' + '</button>'
          + '</div>'
        ,
        showCancelButton: false,
        showConfirmButton: false,
      });

      let btn = document.getElementById("btnGiveOptionsAccept");
      btn.addEventListener("click", (e: Event) => {
        this.nav.pop();
        Swal.close();
      });
      let btn2 = document.getElementById("btnGiveOptionsCancel");
      btn2.addEventListener("click", (e: Event) => {
        Swal.close();
      });
    };
  }

  isControlOk(name: string, typeError: string) {
    let frmControl: AbstractControl = this.registerForm.get(name);
    return !frmControl.hasError(typeError);
  }
  wasTouched(name: string) {
    let frmControl: AbstractControl = this.registerForm.get(name);
    return frmControl.touched;
  }
  validateForm() {
    let controls: any = this.registerForm.controls;
    if (this.registerForm.valid) {
      this.storeName = controls.name.value;
      if (!this.userToEdit) {
        this.password = controls.password.value;
        this.confirmPassword = controls.confirmPassword.value;
        this.email = controls.email.value;
      }
      if (!this.userToEdit && this.password != this.confirmPassword) {
        throw "Las contraseñas no coinciden";
      }
    }
    else if (!controls.name.valid) {
      throw "Nombre es incorrecto";
    }
    else if (!controls.email.valid) {
      throw "Email es incorrecto";
    }
  }

  // register and go to home page
  register() {
    try {
      this.validateForm();
    } catch (error) {
      this.logProvider.addError({
        error:error,
        userId:this.userProvider.getCurrentUser().id,
        page:"register",
        function:"register L163",
        object:null,
      });
      Swal({
        type: 'info',
        title: 'Error',
        html: error +
          '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsAccept" type="button" role="button"" class="customSwalBtnRed">' + 'Aceptar' + '</button>',
        showCancelButton: false,
        showConfirmButton: false,
      });
      let btn3 = document.getElementById("btnGiveOptionsAccept");
      btn3.addEventListener("click", (e: Event) => {
        Swal.close();
      });
    }
    if (!this.storeName || !this.email || (!this.password && !this.userToEdit)) {
      Swal({
        type: 'info',
        title: 'Atención',
        html: 'Por favor completa todos los datos' +
          '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsAccept" type="button" role="button"" class="customSwalBtnRed">' + 'Aceptar' + '</button>',
        showCancelButton: false,
        showConfirmButton: false,
      });
      let btn3 = document.getElementById("btnGiveOptionsAccept");
      btn3.addEventListener("click", (e: Event) => {
        Swal.close();
      });
      return false;
    }

    if (!this.userToEdit && this.password != this.confirmPassword) {
      Swal({
        type: 'info',
        title: 'Atención',
        html: 'Las contraseñas no coinciden' +
          '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsAccept" type="button" role="button"" class="customSwalBtnRed">' + 'Aceptar' + '</button>',
        showCancelButton: false,
        showConfirmButton: false,
      });
      let btn3 = document.getElementById("btnGiveOptionsAccept");
      btn3.addEventListener("click", (e: Event) => {
        Swal.close();
      });
      return false;
    }
    return true;
  }

  registerAdmin() {
    try {
      this.validateForm();
    } catch (error) {
      this.logProvider.addError({
        error:error,
        userId:this.userProvider.getCurrentUser().id,
        page:"register",
        function:"registerAdmin L221",
        object:null,
      });
      Swal({
        type: 'info',
        title: 'Error',
        html: error +
          '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsAccept" type="button" role="button"" class="customSwalBtnRed">' + 'Aceptar' + '</button>',
        showCancelButton: false,
        showConfirmButton: false,
      });
      let btn3 = document.getElementById("btnGiveOptionsAccept");
      btn3.addEventListener("click", (e: Event) => {
        Swal.close();
      });
    }
    if (this.register()) {
      this.loadingProvider.present('Cargando...');
      if(!this.currentUser.testingUser){
        this.currentUser.testingUser = false;
      }
      this.userProvider.registerUser(this.storeName, this.email, this.password, this.store, this.photo, this.selectedUserType, this.currentUser.testingUser).then(a => {
        this.loadingProvider.dismiss();
        this.nav.setRoot(HomePage);
      }, error => {
        Swal({
          type: 'info',
          title: 'Error',
          html: error.message +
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
  }

  registerUser() {
    try {
      this.validateForm();
    } catch (error) {
      this.logProvider.addError({
        error:error,
        userId:this.userProvider.getCurrentUser().id,
        page:"register",
        function:"registerUser L267",
        object:null,
      });
      Swal({
        type: 'info',
        title: 'Error',
        html: error +
          '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsAccept" type="button" role="button"" class="customSwalBtnRed">' + 'Aceptar' + '</button>',
        showCancelButton: false,
        showConfirmButton: false,
      });
      let btn3 = document.getElementById("btnGiveOptionsAccept");
      btn3.addEventListener("click", (e: Event) => {
        Swal.close();
      });
    }
    if (this.register()) {
      this.loadingProvider.present('Cargando...');
      if(!this.currentUser.testingUser){
        this.currentUser.testingUser = false;
      }
      this.userProvider.registerUser(this.storeName, this.email, this.password, this.store, this.photo, this.selectedUserType, this.currentUser.testingUser).then(a => {
        this.loadingProvider.dismiss();
        this.nav.setRoot(WaitersPage);
      }).catch(error => {
        this.logProvider.addError({
          error:error,
          userId:this.userProvider.getCurrentUser().id,
          page:"register",
          function:"registerUser L293",
          object:null,
        });
        this.loadingProvider.dismiss();
        Swal({
          type: 'info',
          title: 'Error',
          html: error.message +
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
  }


  chooseFile() {
    document.getElementById('file').click();
  }

  upload() {
    // Create a root reference
    let storageRef = firebase.storage().ref();
    //Validates extension
    let file: File = (<HTMLInputElement>document.getElementById('file')).files[0];
    let supported: string[] = ['image/jpeg', 'image/jpg', 'image/png'];
    if (!supported.some(t => t == file.type.trim().toLowerCase())) {
      Swal({
        type: 'info',
        title: 'Error',
        html: 'La imagen sólo puede ser del tipo JPEG, JPG o PNG' +
          '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsAccept" type="button" role="button"" class="customSwalBtnRed">' + 'Aceptar' + '</button>',
        showCancelButton: false,
        showConfirmButton: false,
      });
      let btn3 = document.getElementById("btnGiveOptionsAccept");
      btn3.addEventListener("click", (e: Event) => {
        Swal.close();
      });
    }
    // This currently only grabs category 0, TODO refactor it to grab them all
    for (let selectedFile of [(<HTMLInputElement>document.getElementById('file')).files[0]]) {
      let path = `/images/${selectedFile.name}`;
      let iRef = storageRef.child(path);
      iRef.put(selectedFile).then((snapshot) => {
        if (this.userToEdit) {
          this.userToEdit.photoUrl = snapshot.downloadURL;
        } else {
          this.photo = snapshot.downloadURL;
        }
      });
    }
  }

  editUser() {
    try {
      this.validateForm();
    } catch (error) {
      this.logProvider.addError({
        error:error,
        userId:this.userProvider.getCurrentUser().id,
        page:"register",
        function:"editUser L360",
        object:null,
      });
      Swal({
        type: 'info',
        title: 'Error',
        html: error +
          '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsAccept" type="button" role="button"" class="customSwalBtnRed">' + 'Aceptar' + '</button>',
        showCancelButton: false,
        showConfirmButton: false,
      });
      let btn3 = document.getElementById("btnGiveOptionsAccept");
      btn3.addEventListener("click", (e: Event) => {
        Swal.close();
      });
    }
    this.loadingProvider.present('Guardando...');
    this.userToEdit.type = this.selectedUserType;
    this.userToEdit.name = this.storeName;
    if (this.register()) {
      this.userProvider.update(this.userToEdit);
      Swal({
        type: 'info',
        title: 'Error',
        html: 'El usuario fue actualizado' +
          '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsAccept" type="button" role="button"" class="customSwalBtnRed">' + 'Aceptar' + '</button>',
        showCancelButton: false,
        showConfirmButton: false,
      });
      let btn3 = document.getElementById("btnGiveOptionsAccept");
      btn3.addEventListener("click", (e: Event) => {
        Swal.close();
      });
      this.loadingProvider.dismiss();
      this.nav.setRoot(WaitersPage);
    }
    this.loadingProvider.dismiss();
  }
  // go to login page
  login() {
    this.nav.setRoot(LoginPage);
  }
}
