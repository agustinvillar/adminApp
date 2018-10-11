import { Component } from '@angular/core';
import { NavController, ToastController } from 'ionic-angular';
import { StoreProvider } from "../../providers/store/store";
import { Store } from "../../models/store";
import * as firebase from 'firebase';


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

  constructor(public nav: NavController, public toastCtrl: ToastController,
              public storeProvider: StoreProvider) {
    this.restaurant = storeProvider.getCurrent();
  }

  // save form
  save() {
    this.storeProvider.update(this.restaurant);
    let toast = this.toastCtrl.create({
      message: 'Cambios Guardados!',
      duration: 3000,
      position: 'middle'
    });
    toast.present();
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
}
