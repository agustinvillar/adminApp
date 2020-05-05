import { Component } from '@angular/core';
import { NavParams, Events, ViewController } from 'ionic-angular';
import { Store } from '../../models/store';
import { UserProvider } from '../../providers/user/user';
import { PageTypeInterface } from '../interfaces/pageType';
import * as Enums from '../../app/enums';
import { ModalPage } from '../abstracts/modal';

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
export class PreviewRestoModalPage extends ModalPage implements PageTypeInterface {

  public restaurant: Store;
  pinMenu: boolean;

  constructor(public navParams: NavParams, public events: Events,
    public userProvider: UserProvider, public viewCtrl: ViewController) {
    super(viewCtrl, events)
    this.pinMenu = this.userProvider.getPinUnPin();
    this.events.subscribe("pinUnPin", value => {
      this.pinMenu = value;
    });
    this.restaurant = this.navParams.get('resto');
  }

  dismiss() {
    this.viewCtrl.dismiss()
  }
  getType() {
    return Enums.PageType.Modal
  }

}
