import { Component } from '@angular/core';
import { NavController } from 'ionic-angular';
import { RegisterPage } from "../register/register";
import { IonicSelectableComponent } from 'ionic-selectable';
import { RestoActivityPage } from "../restoActivity/restoActivity";
import { UserProvider } from "../../providers/user/user";
import { StoreProvider } from "../../providers/store/store";
import { Store } from "../../models/store";
import { Events } from 'ionic-angular';
import Swal from 'sweetalert2';
import { ScreenOrientation } from '@ionic-native/screen-orientation'


/*
 Generated class for the LoginPage page.

 See http://ionicframework.com/docs/v2/components/#navigation for more info on
 Ionic pages and navigation.
 */
@Component({
  selector: 'page-superLogin',
  templateUrl: 'superLogin.html'
})
export class SuperLoginPage {
  email: any;
  password: any;
  storeList:  Array<Store>;
  storeSelected: string;
  storeName: string;

  constructor(public nav: NavController,public events: Events,
              public userProvider: UserProvider, public storeProvider: StoreProvider,
              private orientation: ScreenOrientation) {
                orientation.lock(orientation.ORIENTATIONS.PORTRAIT);
                storeProvider.all().subscribe(snapshot => {
                  this.storeList = snapshot;
                  this.storeList.sort(function (a,b){
                    if(a.name > b.name){
                      return 1;
                    }
                    if(a.name < b.name){
                      return -1;
                    }
                    return 0;
                  });
                });
                events.subscribe('restostatus', (restostatus) =>{
                  if(restostatus == false){
                    this.userProvider.logout();
                    Swal({
                      type: 'info',
                      title: 'Problema con Base de Datos' ,
                      html: 'Error al conectarse con la base de datos. Intente mas tarde.'+
                      '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsAccept" type="button" role="button"" class="customSwalBtnRed">' + 'Aceptar' + '</button>',
                      showCancelButton: false,
                      showConfirmButton: false,
                    });
                    let btn3 = document.getElementById("btnGiveOptionsAccept");
                    btn3.addEventListener("click", (e:Event) => {
                      Swal.close();
                    });
                  }
                });
  }

  // login and go to home page
  login() {
    console.log("store ", this.storeSelected);
    this.userProvider.initProvidersSuperUser(this.storeSelected);
    for(let i=0; i<this.storeList.length; i++){
      if(this.storeList[i].id == this.storeSelected){
        this.storeName = this.storeList[i].name;
      }
    }
    this.events.publish('superName', this.storeName);  
    this.events.publish('superUserLogin');
    this.nav.setRoot(RestoActivityPage);
  }

  register() {
    this.nav.setRoot(RegisterPage);
  }

  restoChange(event: {
    component: IonicSelectableComponent,
    value: any
  }){}


}
