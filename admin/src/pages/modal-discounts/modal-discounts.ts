import { Component } from '@angular/core';
import { Events, IonicPage, NavController, NavParams, ViewController } from 'ionic-angular';
import { DiscountType } from '../../app/enums';
import { ModalPage } from '../abstracts/modal';

/**
 * Generated class for the ModalDiscountsPage page.
 *
 * See https://ionicframework.com/docs/components/#navigation for more info on
 * Ionic pages and navigation.
 */

@Component({
  selector: 'page-modal-discounts',
  templateUrl: 'modal-discounts.html',
})
export class ModalDiscountsPage extends ModalPage{
  discountArray: Array<
  {
    name: string,
    type: DiscountType,
    number: number,
  }> = [];

  constructor(public navCtrl: NavController, public navParams: NavParams,
    public viewCtrl: ViewController, public events: Events,) {
      super(viewCtrl, events)
  }

  ionViewDidLoad() {
    let getDiscounts = this.navParams.get('discounts');
    this.discountArray = getDiscounts?getDiscounts:[];
  }

  dismiss(){
    this.viewCtrl.dismiss();
  }

  setDiscounts(discounts){
    this.discountArray = discounts;
    this.viewCtrl.dismiss({discounts:this.discountArray});
  }

}
