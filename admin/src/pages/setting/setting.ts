import { Component } from '@angular/core';
import { NavController, ToastController, AlertController } from 'ionic-angular';
import { StoreProvider } from "../../providers/store/store";
import { UserProvider } from "../../providers/user/user";
import { Geolocation, Geoposition } from '@ionic-native/geolocation';
import { Store } from "../../models/store";
import { Events } from 'ionic-angular';
import * as firebase from 'firebase';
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

  constructor(public nav: NavController, public toastCtrl: ToastController,private geolocation: Geolocation,

              public storeProvider: StoreProvider, public userProvider: UserProvider,public events: Events,public alertCtrl: AlertController) {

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
  console.log('va a crear el coder');
  let dirToQuery = this.restaurant.address + ','+ this.restaurant.city;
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

  setMaxTa(number){
    if(number){
    this.restaurant.takeAwayMargin = parseInt(number);
    if(this.restaurant.takeAwayMargin > 60){
      this.restaurant.takeAwayMargin = 60;
      }
    }
  }

    marginTaInfo(){
      let alert = this.alertCtrl.create({
        message: 'El margen de entrega de Take Away se refiere al tiempo minimo necesario (en minutos) que el restaurante necesita para entregar un pedido. De forma que los clientes no puedan concretar una entrega antes de que haya pasado dicho tiempo',
        buttons: ['OK']
      });
      return alert.present();
  }

}
