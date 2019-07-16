import { Component } from '@angular/core';
import { NavController, NavParams } from 'ionic-angular';
import { Store } from '../../models/store';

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

  constructor(public navCtrl: NavController, public navParams: NavParams) {
    this.restaurant = this.navParams.get('resto');
  }


}
