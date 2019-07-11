import { Component } from '@angular/core';
import { NavController, ToastController, AlertController } from 'ionic-angular';
import { StoreProvider } from "../../providers/store/store";
import { UserProvider } from "../../providers/user/user";
import { Store } from "../../models/store";
import { Events } from 'ionic-angular';
import * as firebase from 'firebase';
import { HomePage } from '../home/home';
import Swal from 'sweetalert2';
declare let swal: any;
declare var google: any;



/*
  Generated class for the LoginPage page.

  See http://ionicframework.com/docs/v2/components/#navigation for more info on
  Ionic pages and navigation.
*/
@Component({
  selector: 'page-setting',
  templateUrl: 'setting.html',
})
export class SettingPage {
  restaurant: Store;
  isSuper:boolean;
  notificationChange:boolean;

  constructor(public nav: NavController, public toastCtrl: ToastController,
              public storeProvider: StoreProvider, public userProvider: UserProvider,public events: Events,
              public alertCtrl: AlertController) {
    this.restaurant = storeProvider.getCurrent();
    this.isSuper =false;
    userProvider.authenticated.subscribe(user => {
      this.isSuper = user.isSuperUser;
    });
    if(!this.restaurant.allowNotifications){
      this.restaurant.allowNotifications = false;
    }
    this.notificationChange = this.restaurant.allowNotifications;
  }

  showResult(result) {
    this.restaurant.lat = result.geometry.location.lat();
    this.restaurant.long = result.geometry.location.lng();
}

  // save form
  save() {
  let geocoder = new google.maps.Geocoder();

  let dirToQuery = this.restaurant.address + ',' + this.restaurant.city;
  if(this.validateDates()){
    if (geocoder) {
      geocoder.geocode({'address': dirToQuery}, (result, status) => {
        this.restaurant.lat = result[0].geometry.location.lat();
        this.restaurant.long = result[0].geometry.location.lng();

        this.storeProvider.update(this.restaurant);
        if(this.notificationChange != this.restaurant.allowNotifications){
          this.events.publish('notiAllowChange');
        }
        let toast = this.toastCtrl.create({
          message: 'Cambios Guardados!',
          duration: 3000,
          position: 'middle'
        });
        toast.present();
      });


  }
  }else{ 
    let alert = this.alertCtrl.create({
      message: "Los intervalos de horarios ingresados no son validos",
      buttons: ['OK']
    });
    alert.present();
  }

  }

checkDays(){
  if(this.restaurant.closedDay == 'Lunes,Martes,Miercoles,Jueves,Viernes,Sabado,Domingo'){
    Swal.fire({
      title: '<strong>Error en dias de cierre</strong>',
      type: 'error',
      text:'No se pueden seleccionar todos los dias de la semana!. Por favor modifique los parametros'+
      '<br><br><div class="swalButtonContainer"><button id="btnAccept" type="button" role="button"" class="customSwalBtnRed">' + 'Aceptar' + '</button>',
      showCancelButton: false,
      showConfirmButton: false,
    });
    let btn = document.getElementById("btnAccept");
    btn.addEventListener("click", (e:Event) => {
      Swal.close();
      this.restaurant.closedDay = '';
    });
  }
}
  validateDates(){
    if(!this.restaurant.open24Hours){
      if(this.restaurant.secondShift){
        let firstOpen = this.restaurant.open;
        let firstCloses = this.restaurant.closes;
        let secondOpen = this.restaurant.secondOpen;
        let secondCloses = this.restaurant.secondCloses;
        if(firstCloses < firstOpen){
          return secondOpen < secondCloses && secondCloses < firstOpen && secondOpen > firstCloses;
        }else if(secondOpen < firstOpen){
          this.restaurant.secondOpen = this.restaurant.open;
          this.restaurant.secondCloses = this.restaurant.closes; 
          this.restaurant.open = secondOpen;
          this.restaurant.closes = secondCloses;
          return firstOpen < firstCloses && secondOpen < secondCloses && secondCloses < firstOpen;
        }else if(secondOpen < firstCloses){
          return secondOpen < secondCloses && firstOpen < firstCloses && secondCloses < firstOpen
        }else if(secondCloses < secondOpen){
          return firstOpen < firstCloses && secondCloses < firstOpen && firstCloses < secondOpen;
        }else{ 
          return firstOpen < firstCloses && secondOpen > firstCloses && secondCloses > secondOpen;
        }
      }
      return true;
    }
    return true;
  }

  // choose file for upload
  chooseFile() {
    document.getElementById('file').click();
  }

  // upload thumb for category
  upload() {
    // Create a root reference
    let storageRef = firebase.storage().ref();

    // This currently only grabs category 0, TODO refactor it to grab them all
    for (let selectedFile of [(<HTMLInputElement>document.getElementById('file')).files[0]]) {
      let path = `/images/${selectedFile.name}`;
      let iRef = storageRef.child(path);
      iRef.put(selectedFile).then((snapshot) => {
        this.restaurant.photo = snapshot.downloadURL;
      });
    }
  }

  setMax(number){
    if(number){
    this.restaurant.openTableMargin = parseInt(number);
    if(this.restaurant.openTableMargin > 120){
      this.restaurant.openTableMargin = 120;
      }
    }
  }

}
