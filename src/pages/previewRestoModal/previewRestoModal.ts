import { Component } from '@angular/core';
import { Events, IonicPage, NavParams, ViewController } from 'ionic-angular';
import { Store } from '../../models/store';
import { UserProvider } from '../../providers/user/user';

@IonicPage()
@Component({
  selector: 'previewRestoModal',
  templateUrl: 'previewRestoModal.html',
})
export class PreviewRestoModalPage {
  public restaurant: Store;

  constructor(
    public navParams: NavParams,
    public events: Events,
    public userProvider: UserProvider,
    public viewCtrl: ViewController
  ) {
    this.restaurant = this.navParams.get('resto');
  }

  dismiss() {
    this.viewCtrl.dismiss();
  }
}
