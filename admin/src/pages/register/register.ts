import { Component } from '@angular/core';
import { AlertController, NavController, NavParams } from 'ionic-angular';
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
  storeName: string;
  email: string;
  password: string;
  confirmPassword: string;
  userType:string;
  photo:string;
  store:Store;
  userTypes:String[];
  selectedUserType:string;
  userToEdit:User;
  registerForm : FormGroup;
  

  constructor(public nav: NavController, public alertCtrl: AlertController, public userProvider: UserProvider,
              public loadingProvider: LoadingProvider, public navParams: NavParams, public storeProvider:StoreProvider,
              public settingsProvider:SettingProvider, public formBuilder : FormBuilder) {

                let emailPattern : RegExp = /^(([^<>()\[\]\\.,;:\s@"]+(\.[^<>()\[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
                let namePattern : RegExp = /^(([a-zA-Z]+)([ ]+)?)+$/;


                this.userType = this.navParams.get('userType');
                this.userToEdit = this.navParams.get('edit');
                if(this.userToEdit){
                  this.email = this.userToEdit.email;
                  this.storeName = this.userToEdit.name;
                  this.userType = this.userToEdit.type;
                }else{
                  this.email = "";
                  this.storeName = "";
                }
                if(this.userType){
                  this.store = this.storeProvider.getCurrent();
                  this.settingsProvider.getUserTypes().take(1).subscribe(res => {
                    this.userTypes = res.types;
                    if(this.userToEdit){
                      this.selectedUserType = this.userToEdit.type;
                    }else{
                      this.selectedUserType = "Mozo";
                    }
                  });
                }
                if(this.userToEdit){
                  this.registerForm = formBuilder.group({
                    'email' : new FormControl(this.email, Validators.compose([Validators.pattern(emailPattern), Validators.required])),
                    'name' : new FormControl(this.storeName, Validators.compose([Validators.required, Validators.minLength(5), Validators.maxLength(50), Validators.pattern(namePattern)])),
                  }, {
                    updateOn: 'submit'
                  });
                }else{
                  this.registerForm = formBuilder.group({
                    'email' : new FormControl(this.email, Validators.compose([Validators.pattern(emailPattern), Validators.required])),
                    'password' :  new FormControl('', Validators.required),
                    'confirmPassword' : new FormControl('', Validators.required),
                    'name' : new FormControl(this.storeName, Validators.compose([Validators.required, Validators.minLength(5), Validators.maxLength(50), Validators.pattern(namePattern)])),
                  }, {
                    updateOn: 'submit'
                  });
                }

                this.photo = "../../assets/img/default-thumbnail.jpg";
  }

  isControlOk(name : string, typeError : string){
    let frmControl: AbstractControl = this.registerForm.get(name);
    return !frmControl.hasError(typeError);
  }
  wasTouched(name : string){
    let frmControl: AbstractControl = this.registerForm.get(name);
    return frmControl.touched;
  }
  validateForm(){
    let controls : any  = this.registerForm.controls;
    if(this.registerForm.valid){
      if(this.userToEdit){
        this.userToEdit.name= controls.name.value;
        this.userToEdit.email= controls.email.value;
      }else{
        this.storeName = controls.name.value;
        this.password = controls.password.value;
        this.confirmPassword = controls.confirmPassword.value;
        this.email = controls.email.value;
      }
      if (this.password != this.confirmPassword){
        throw "Las contraseñas no coinciden";
      }
    }
    else if(!controls.name.valid){
      throw "Nombre es incorrecto";
    }
    else if(!controls.email.valid){
      throw "Email es incorrecto";
    }
  }

  // register and go to home page
  register() {
    try {
      this.validateForm();
    } catch (error) {
      let alert = this.alertCtrl.create({
        message: error,
        buttons: ['OK']
      });
      return alert.present();
    }
    if (!this.storeName || !this.email || (!this.password && !this.userToEdit)) {
      let alert = this.alertCtrl.create({
        title: 'Atención',
        message: 'Por favor completa todos los datos',
        buttons: ['OK']
      });
      alert.present();
      return false;
    }

    if (!this.userToEdit && this.password != this.confirmPassword) {
      let alert = this.alertCtrl.create({
        title: 'Atención',
        message: 'Las contraseñas no coinciden',
        buttons: ['OK']
      });
      alert.present();
      return false;
    }
    return true;
  }

  registerAdmin(){
    try {
      this.validateForm();
    } catch (error) {
      let alert = this.alertCtrl.create({
        message: error,
        buttons: ['OK']
      });
      return alert.present();
    }
    if(this.register()){
      this.loadingProvider.present('Cargando...');
      this.userProvider.register(this.email, this.password, this.storeName).then(a => {
        this.loadingProvider.dismiss();
        this.nav.setRoot(HomePage);
      }, error => {
        this.loadingProvider.dismiss();
        let alert = this.alertCtrl.create({
          message: error.message,
          buttons: ['OK']
        });
        alert.present();
      });
    }
  }

  registerUser(){
    try {
      this.validateForm();
    } catch (error) {
      let alert = this.alertCtrl.create({
        message: error,
        buttons: ['OK']
      });
      return alert.present();
    }
    if(this.register()){
      this.loadingProvider.present('Cargando...');
      this.userProvider.registerUser(this.storeName,this.email, this.password,this.store,this.photo,this.selectedUserType).then( a => {
        this.loadingProvider.dismiss();
        this.nav.setRoot(WaitersPage);
      }).catch(error => {
        this.loadingProvider.dismiss();
        let alert = this.alertCtrl.create({
          message: error.message,
          buttons: ['OK']
        });
        alert.present();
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
      let alert = this.alertCtrl.create({
        message: 'La imagen sólo puede ser del tipo JPEG, JPG o PNG',
        buttons: ['OK']
      });
      return alert.present();
    }
    // This currently only grabs category 0, TODO refactor it to grab them all
    for (let selectedFile of [(<HTMLInputElement>document.getElementById('file')).files[0]]) {
      let path = `/images/${selectedFile.name}`;
      let iRef = storageRef.child(path);
      iRef.put(selectedFile).then((snapshot) => {
        if(this.userToEdit){
          this.userToEdit.photoUrl =  snapshot.downloadURL;
        }else{
          this.photo = snapshot.downloadURL;
        }
      });
    }
  }

  editUser(){
    try {
      this.validateForm();
    } catch (error) {
      let alert = this.alertCtrl.create({
        message: error,
        buttons: ['OK']
      });
      return alert.present();
    }
    this.loadingProvider.present('Guardando...');
      this.selectedUserType = this.userToEdit.type;
      this.storeName = this.userToEdit.name;
      this.email = this.userToEdit.email;
      if(this.register()){
      this.userProvider.update(this.userToEdit);
      let alert = this.alertCtrl.create({
        title: 'Exito',
        message: 'El usuario fue actualizado',
        buttons: ['OK']
      });
      this.loadingProvider.dismiss();
      alert.present();
      this.nav.setRoot(WaitersPage);
    }
    this.loadingProvider.dismiss();
  }
  // go to login page
  login() {
    this.nav.setRoot(LoginPage);
  }
}
