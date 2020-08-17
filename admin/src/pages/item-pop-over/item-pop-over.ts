import { Component } from '@angular/core';
import { NavParams, LoadingController, Events, ViewController } from 'ionic-angular';
import { ItemProvider } from '../../providers/item/item';
import { UserProvider } from '../../providers/user/user';
import { PromotionsProvider } from '../../providers/promotions/promotions';

/**
 * Generated class for the ItemPopOverPage page.
 *
 * See https://ionicframework.com/docs/components/#navigation for more info on
 * Ionic pages and navigation.
 */

@Component({
  selector: 'page-item-pop-over',
  templateUrl: 'item-pop-over.html',
})
export class ItemPopOverPage {
  item: any;
  promotion: any;
  pinMenu: boolean;

  constructor(public navParams: NavParams, public viewCtrl: ViewController,
    public events: Events, public userProvider: UserProvider,
    public itemProvider: ItemProvider, public loadingCtrl: LoadingController,
    private promotionProvider: PromotionsProvider) {
    this.pinMenu = this.userProvider.getPinUnPin();
    this.item = this.navParams.get('item');
    this.promotion = this.navParams.get('promotion');
    this.events.subscribe("pinUnPin", value => {
      this.pinMenu = value;
    });

  }

  deletePromotion(){
    let loader = this.loadingCtrl.create({
      content: 'Borrando promocion ...',
    })
    loader.present();
    this.promotionProvider.remove(this.promotion.id);
    loader.dismiss();
    this.viewCtrl.dismiss();
  }
  deleteItem() {
    let loader = this.loadingCtrl.create({
      content: 'Borrando ítem ...',
    });
    loader.present();
    this.itemProvider.remove(this.item.id);
    loader.dismiss();
    this.viewCtrl.dismiss();
  }

  deactivate(){
    this.itemProvider.updateActive(this.item.id, false);
    this.viewCtrl.dismiss();
  }

  activate(){
    this.itemProvider.updateActive(this.item.id, true);
    this.viewCtrl.dismiss();
  }
}
