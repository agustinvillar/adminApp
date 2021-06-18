import { Component } from '@angular/core';
import { NavController, NavParams, ViewController } from 'ionic-angular';
import { Store } from '../../models/store';

/**
 * Generated class for the ModalQuarterInfoPage page.
 *
 * See https://ionicframework.com/docs/components/#navigation for more info on
 * Ionic pages and navigation.
 */
@Component({
  selector: 'page-modal-quarter-info',
  templateUrl: 'modal-quarter-info.html',
})
export class ModalQuarterInfoPage {
  allQuartersInfo: Array<{ from: string, to: string, amount: number }>
  store: Store;
  constructor(public navCtrl: NavController, public navParams: NavParams,
    private viewCtrl: ViewController) {
    this.allQuartersInfo = this.navParams.get('allQuartersInfo');
    this.store = this.navParams.get('store');
  }

  dismiss() {
    this.viewCtrl.dismiss();
  }

}
