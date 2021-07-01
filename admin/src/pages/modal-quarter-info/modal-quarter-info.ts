import { Component } from '@angular/core';
import {
  IonicPage,
  NavController,
  NavParams,
  ViewController,
} from 'ionic-angular';
import { Store } from '../../models/store';

@IonicPage()
@Component({
  selector: 'page-modal-quarter-info',
  templateUrl: 'modal-quarter-info.html',
})
export class ModalQuarterInfoPage {
  allQuartersInfo: Array<{ from: string; to: string; amount: number }>;
  store: Store;
  constructor(
    public navCtrl: NavController,
    public navParams: NavParams,
    private viewCtrl: ViewController
  ) {
    this.allQuartersInfo = this.navParams.get('allQuartersInfo');
    this.store = this.navParams.get('store');
  }

  dismiss() {
    this.viewCtrl.dismiss();
  }
}
