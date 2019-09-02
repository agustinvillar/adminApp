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
  

  constructor(public nav: NavController, public alertCtrl: AlertController, public userProvider: UserProvider,
              public loadingProvider: LoadingProvider, public navParams: NavParams, public storeProvider:StoreProvider,
              public settingsProvider:SettingProvider) {
                this.userType = this.navParams.get('userType');
                this.userToEdit = this.navParams.get('edit');
                if(this.userToEdit){
                  this.email = this.userToEdit.email;
                  this.storeName = this.userToEdit.name;
                  this.userType = this.userToEdit.type;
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
                this.photo = "../../assets/img/default-thumbnail.jpg";
  }

  // register and go to home page
  register() {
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
        this.photo = snapshot.downloadURL;
      });
    }
  }

  editUser(){
    if(this.register()){
      this.userToEdit.type = this.selectedUserType;
      this.userToEdit.name = this.storeName;
      this.userToEdit.email = this.email;
      this.userProvider.update(this.userToEdit);
      let alert = this.alertCtrl.create({
        title: 'Exito',
        message: 'El usuario fue actualizado',
        buttons: ['OK']
      });
      alert.present();
    }
  }

  // go to login page
  login() {
    this.nav.setRoot(LoginPage);
  }
}
