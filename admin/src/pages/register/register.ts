import { Component, ViewChild } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  FormControl,
  FormGroup,
  Validators,
} from '@angular/forms';
import * as firebase from 'firebase';
import {
  Events,
  IonicPage,
  Navbar,
  NavController,
  NavParams,
} from 'ionic-angular';
import Swal from 'sweetalert2';
import * as Enums from '../../app/enums';
import { ErrorLog } from '../../models/errorlog';
import { Store } from '../../models/store';
import { User } from '../../models/user';
import { GeneralProvider } from '../../providers/API/general/general';
import { CommonCodeProvider } from '../../providers/common-code/common-code';
import { DEFAULT_ITEM_THUMB } from '../../providers/constants';
import { LoadingProvider } from '../../providers/loading/loading';
import { LogProvider } from '../../providers/log/log';
import { ADMIN_PAGES } from '../../providers/pages';
import { StoreProvider } from '../../providers/store/store';
import { UserProvider } from '../../providers/user/user';

@IonicPage()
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
  selectedUserType: Enums.userType;
  userToEdit: User;
  registerForm: FormGroup;
  restoType: Enums.typeOfRestaurant;

  constructor(
    public nav: NavController,
    public userProvider: UserProvider,
    public logProvider: LogProvider,
    public loadingProvider: LoadingProvider,
    public navParams: NavParams,
    public storeProvider: StoreProvider,
    public formBuilder: FormBuilder,
    public events: Events,
    public generalProvider: GeneralProvider,
    public commonCodeProvider: CommonCodeProvider
  ) {
    this.restoType = this.userProvider.getTypeOfRestaurant();
    this.store = storeProvider.getCurrent();
    let emailPattern: RegExp =
      /^(([^<>()\[\]\\.,;:\s@"]+(\.[^<>()\[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
    let namePattern: RegExp = /^(([a-zA-Z]+)([ ]+)?)+$/;

    this.userProvider
      .getCurrent()
      .take(1)
      .subscribe((res) => {
        this.currentUser = res;
      });
    this.userType = this.navParams.get('userType');
    this.userToEdit = this.navParams.get('edit');
    if (this.userToEdit) {
      this.email = this.userToEdit.email;
      this.storeName = this.userToEdit.name;
      this.userType = this.userToEdit.userType;
    } else {
      this.email = '';
      this.storeName = '';
    }
    if (this.userType) {
      this.store = this.storeProvider.getCurrent();
      this.userTypes = [Enums.userType.waiter, Enums.userType.cahseer];
      if (this.restoType && this.restoType == Enums.typeOfRestaurant.onlyTa) {
        this.userTypes = this.userTypes.filter((o) => {
          return o != Enums.userType.waiter;
        });
      }
      if (this.userToEdit) {
        this.selectedUserType = this.userToEdit.userType;
      } else if (this.restoType != Enums.typeOfRestaurant.onlyTa) {
        this.selectedUserType = Enums.userType.waiter;
      } else {
        this.selectedUserType = Enums.userType.cahseer;
      }
    }
    if (this.userToEdit) {
      this.registerForm = formBuilder.group(
        {
          name: new FormControl(
            this.storeName,
            Validators.compose([
              Validators.required,
              Validators.minLength(5),
              Validators.maxLength(50),
              Validators.pattern(namePattern),
            ])
          ),
          email: new FormControl(
            this.userToEdit.email,
            Validators.compose([
              Validators.pattern(emailPattern),
              Validators.required,
            ])
          ),
        },
        {
          updateOn: 'submit',
        }
      );
    } else {
      this.registerForm = formBuilder.group(
        {
          email: new FormControl(
            this.email,
            Validators.compose([
              Validators.pattern(emailPattern),
              Validators.required,
            ])
          ),
          password: new FormControl('', Validators.required),
          confirmPassword: new FormControl('', Validators.required),
          name: new FormControl(
            this.storeName,
            Validators.compose([
              Validators.required,
              Validators.maxLength(50),
              Validators.pattern(namePattern),
            ])
          ),
        },
        {
          updateOn: 'submit',
        }
      );
    }

    this.photo = '../../' + DEFAULT_ITEM_THUMB;
  }

  // nav back button action
  ionViewDidEnter() {
    this.navBar.backButtonClick = () => {
      Swal({
        type: 'warning',
        title: '¡Atención!',
        html:
          '<div class="swalButtonContainer">' +
          '<h6>Si regresa los cambios no se guardarán.</h6>' +
          '<button id="btnGiveOptionsAccept" type="button" role="button"" class="customSwalBtnRed">' +
          'Confirmar' +
          '</button>' +
          '<button id="btnGiveOptionsCancel" type="button" role="button"" class="customSwalBtnGreen">' +
          'Cancelar' +
          '</button>' +
          '</div>',
        showCancelButton: false,
        showConfirmButton: false,
      });

      let btn = document.getElementById('btnGiveOptionsAccept');
      btn.addEventListener('click', (e: Event) => {
        this.nav.pop();
        Swal.close();
      });
      let btn2 = document.getElementById('btnGiveOptionsCancel');
      btn2.addEventListener('click', (e: Event) => {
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
        throw 'Las contraseñas no coinciden';
      }
    } else if (!controls.name.valid) {
      throw 'Nombre es incorrecto';
    } else if (!controls.email.valid) {
      throw 'Email es incorrecto';
    }
  }

  // register and go to home page
  register() {
    try {
      this.validateForm();
    } catch (error) {
      Swal({
        type: 'info',
        title: 'Error',
        html:
          error +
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
    if (
      !this.storeName ||
      !this.email ||
      (!this.password && !this.userToEdit)
    ) {
      Swal({
        type: 'info',
        title: 'Atención',
        html:
          'Por favor completa todos los datos' +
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
      return false;
    }

    if (!this.userToEdit && this.password != this.confirmPassword) {
      Swal({
        type: 'info',
        title: 'Atención',
        html:
          'Las contraseñas no coinciden' +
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
      return false;
    }
    return true;
  }

  registerAdmin() {
    try {
      this.validateForm();
    } catch (error) {
      Swal({
        type: 'info',
        title: 'Error',
        html:
          error +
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
    if (this.register()) {
      this.loadingProvider.present('Cargando...');
      this.userProvider
        .registerUser(
          this.storeName,
          this.email,
          this.password,
          this.store,
          this.photo,
          this.selectedUserType
        )
        .then(
          () => {
            this.loadingProvider.dismiss();
            this.nav.setRoot(ADMIN_PAGES.FINANCES_PAGE);
          },
          (error) => {
            Swal({
              type: 'info',
              title: 'Error',
              html:
                error.message +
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

  registerUser() {
    try {
      this.validateForm();
    } catch (error) {
      Swal({
        type: 'info',
        title: 'Error',
        html:
          error +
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
    if (this.register()) {
      this.loadingProvider.present('Cargando...');
      this.userProvider
        .registerUser(
          this.storeName,
          this.email,
          this.password,
          this.store,
          this.photo,
          this.selectedUserType
        )
        .then((a) => {
          this.loadingProvider.dismiss();
          this.nav.setRoot(ADMIN_PAGES.WAITERS_PAGE);
        })
        .catch((e) => {
          const error: ErrorLog = {
            error: JSON.stringify(e),
            userId: this.store.id,
            page: 'RegisterPage',
            function: 'registerUser L283',
            module: 'adminApp',
          };
          this.logProvider.addError(error);
          this.logProvider.logErrors(error);
          this.logProvider.sendErrorViaEmail(error);
          this.loadingProvider.dismiss();
          Swal({
            type: 'info',
            title: 'Error',
            html:
              e.message +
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
    let file: File = (<HTMLInputElement>document.getElementById('file'))
      .files[0];
    let supported: string[] = ['image/jpeg', 'image/jpg', 'image/png'];
    if (!supported.some((t) => t == file.type.trim().toLowerCase())) {
      Swal({
        type: 'info',
        title: 'Error',
        html:
          'La imagen sólo puede ser del tipo JPEG, JPG o PNG' +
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
      return;
    }
    // This currently only grabs category 0, TODO refactor it to grab them all
    for (let selectedFile of [
      (<HTMLInputElement>document.getElementById('file')).files[0],
    ]) {
      const filename = this.commonCodeProvider.cleanFileName(selectedFile.name);
      let path = '/images/' + new Date().getTime() + '-' + filename;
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
      Swal({
        type: 'info',
        title: 'Error',
        html:
          error +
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
    this.loadingProvider.present('Guardando...');
    this.userToEdit.userType = this.selectedUserType;
    this.userToEdit.name = this.storeName;
    this.userToEdit.id = this.currentUser.id;
    if (this.register()) {
      this.userProvider.update(this.userToEdit);
      Swal({
        type: 'info',
        title: 'Exito',
        html:
          'El usuario fue actualizado' +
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
      this.loadingProvider.dismiss();
      this.nav.setRoot(ADMIN_PAGES.WAITERS_PAGE);
    }
    this.loadingProvider.dismiss();
  }
  // go to login page
  login() {
    this.nav.setRoot(ADMIN_PAGES.LOGIN_PAGE);
  }
}
