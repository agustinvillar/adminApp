import { Component } from '@angular/core';
import { NavController, NavParams, Events } from 'ionic-angular';
import { Store } from '../../models/store';
import { UserProvider } from '../../providers/user/user';

/**
 * Generated class for the PreviewRestoModalPage page.
 *
 * See https://ionicframework.com/docs/components/#navigation for more info on
 * Ionic pages and navigation.
 */

@Component({
  selector: 'previewRestoModal',
  templateUrl: 'previewRestoModal.html',
})
export class PreviewRestoModalPage {

  public restaurant: Store;
  pinMenu: boolean;

  constructor(public navCtrl: NavController, public navParams: NavParams,public events:Events,
    public userProvider:UserProvider) {
    this.pinMenu = this.userProvider.getPinUnPin();
    this.events.subscribe("pinUnPin", value => {
      this.pinMenu = value;
    });
    this.restaurant = this.navParams.get('resto');
  }


}
