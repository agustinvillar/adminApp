import { Component } from '@angular/core';
import { NavParams, ViewController, Events } from 'ionic-angular';
import { StoreProvider } from '../../providers/store/store';
import { UserProvider } from '../../providers/user/user';
import { PromotionsProvider } from '../../providers/promotions/promotions';


@Component({
  selector: 'page-promotionPopOver',
  templateUrl: 'promotionPopOver.html',
})
export class PromotionPopOverPage {
  promotion: any;
  pinMenu: boolean;

  constructor(public navParams: NavParams, public viewCtrl: ViewController,
    public storeProvider: StoreProvider, public events: Events, public userProvider:UserProvider) {
      this.pinMenu = this.userProvider.getPinUnPin();
    this.promotion = this.navParams.get('promotion')
    this.events.subscribe("pinUnPin", value => {
      this.pinMenu = value;
    });

  }

  deletePromotion() {
    this.storeProvider.removePromotion(this.promotion);
    this.viewCtrl.dismiss();
  }
}
