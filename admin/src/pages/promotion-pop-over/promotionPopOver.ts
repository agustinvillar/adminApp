import { Component } from '@angular/core';
import { NavParams, ViewController, Events } from 'ionic-angular';
import { StoreProvider } from '../../providers/store/store';
import { UserProvider } from '../../providers/user/user';


@Component({
  selector: 'page-promotionPopOver',
  templateUrl: 'promotionPopOver.html',
})
export class PromotionPopOverPage {
  promotion: any;

  constructor(public navParams: NavParams, public viewCtrl: ViewController,
    public storeProvider: StoreProvider, public events: Events, public userProvider:UserProvider) {
    this.promotion = this.navParams.get('promotion')
  }

  deletePromotion(promo) {
    this.storeProvider.removePromotion(promo);
    this.viewCtrl.dismiss();
  }
}
