import { Component } from '@angular/core';
import { IonicPage, NavController, NavParams, AlertController } from 'ionic-angular';
import { Promotions } from '../../models/promotions';
import { PromotionsProvider } from '../../providers/promotions/promotions';
import * as firebase from 'firebase'
/**
 * Generated class for the PromotionsdetailPage page.
 *
 * See https://ionicframework.com/docs/components/#navigation for more info on
 * Ionic pages and navigation.
 */

@Component({
  selector: 'page-promotionsdetail',
  templateUrl: 'promotionsdetail.html',
})
export class PromotionsdetailPage {

  isEditing = false;
  promotions: Promotions

  constructor(public navCtrl: NavController, public navParams: NavParams, public promotionsProvider: PromotionsProvider,
    public alertCtrl: AlertController, public nav: NavController) {
    if(navParams.get('promotions')){
      this.isEditing = true;
      this.promotions = navParams.get('promotions');
    }
    else{
      this.promotions = promotionsProvider.createNewDefaultPromotion();
    }
  }
  chooseFile() {
    document.getElementById('promotion-thumb').click();
  }
  upload() {
    // Create a root reference
    let storageRef = firebase.storage().ref();
    //Validates extension
    let file: File = (<HTMLInputElement>document.getElementById('promotion-thumb')).files[0];
    let supported: string[] = ['image/jpeg', 'image/jpg', 'image/png'];
    if (!supported.some(t => t == file.type.trim().toLowerCase())) {
      let alert = this.alertCtrl.create({
        message: 'La imagen sólo puede ser del tipo JPEG, JPG o PNG',
        buttons: ['OK']
      });
      return alert.present();
    }

    for (let selectedFile of [(<HTMLInputElement>document.getElementById('promotion-thumb')).files[0]]) {
      let path = "/images/${selectedFile.name}";
      let iRef = storageRef.child(path);
      iRef.put(selectedFile).then((snapshot) => {
        this.promotions.thumbnail = snapshot.downloadURL;
      });
    }
  }
  submit() {

    // update current item
    if (this.isEditing) {
      this.promotionsProvider.update(this.promotions.id, this.promotions);
    } else {
        this.promotionsProvider.add(this.promotions);
    }
    this.nav.pop();
  }


}
