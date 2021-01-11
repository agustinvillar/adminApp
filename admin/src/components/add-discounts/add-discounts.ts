import { Component, Input } from '@angular/core';
import { NavController, NavParams } from 'ionic-angular';
import { DiscountType } from '../../app/enums';

/**
 * Generated class for the AddDiscountsPage page.
 *
 * See https://ionicframework.com/docs/components/#navigation for more info on
 * Ionic pages and navigation.
 */

@Component({
  selector: 'addDiscounts',
  templateUrl: 'add-discounts.html',
})
export class AddDiscountsComponent {
  @Input() discounts: Array<
  { name: string,
    type: DiscountType,
    number: number,
  }>;


  constructor(public navCtrl: NavController, public navParams: NavParams) {
  }

  ionViewDidLoad() {
    console.log('ionViewDidLoad AddDiscountsPage');
  }

}
