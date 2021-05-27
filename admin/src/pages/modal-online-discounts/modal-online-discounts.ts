import { Component } from '@angular/core';
import { Events, NavController, NavParams, ViewController } from 'ionic-angular';
import { tableDiscounts } from '../../app/enums';
import { ModalPage } from '../abstracts/modal';

/**
 * Generated class for the ModalOnlineDiscountsPage page.
 *
 * See https://ionicframework.com/docs/components/#navigation for more info on
 * Ionic pages and navigation.
 */

@Component({
  selector: 'page-modal-online-discounts',
  templateUrl: 'modal-online-discounts.html',
})
export class ModalOnlineDiscountsPage extends ModalPage {
  discountArray: Array<
    {
      name: string,
      type: tableDiscounts,
      number: number,
    }>;

  constructor(public navCtrl: NavController, public navParams: NavParams,
    public viewCtrl: ViewController, public events: Events) {
    super(viewCtrl, events)
  }

  ionViewWillLoad() {
    let prevDiscounts = this.navParams.get('discounts');
    prevDiscounts ? this.discountArray = prevDiscounts : this.discountArray = [];
  }

  setDiscounts(discounts) {
    this.dismiss();
  }

  dismiss() {
    this.viewCtrl.dismiss({ discountArray: this.discountArray });
  }


}
