import { Component } from '@angular/core';
import { IonicPage, NavController, NavParams, ViewController, Events } from 'ionic-angular';
import { UserProvider } from '../../providers/user/user';
import { StoreProvider } from '../../providers/store/store';

/**
 * Generated class for the PhotopopoverPage page.
 *
 * See https://ionicframework.com/docs/components/#navigation for more info on
 * Ionic pages and navigation.
 */

@Component({
  selector: 'page-photopopover',
  templateUrl: 'photopopover.html',
})
export class PhotopopoverPage {
  public photo: any;
  pinMenu: boolean;

  constructor(public navCtrl: NavController, public navParams: NavParams, public viewCtrl: ViewController,
    public events: Events, public userProvider: UserProvider, public storeProvider: StoreProvider) {
   this.pinMenu = this.userProvider.getPinUnPin();
    this.photo = navParams.get('photo')
    this.events.subscribe("pinUnPin", value => {
      this.pinMenu = value;
    });
  }

  deletePhoto() {
    this.storeProvider.removePhoto(this.photo);
    this.viewCtrl.dismiss();
  }
}
