import { Component } from '@angular/core';
import { NavParams, LoadingController, Events, ViewController } from 'ionic-angular';
import { ItemProvider } from '../../providers/item/item';
import { UserProvider } from '../../providers/user/user';
import { PromotionsProvider } from '../../providers/promotions/promotions';

@Component({
  selector: 'page-item-pop-over',
  templateUrl: 'item-pop-over.html',
})
export class ItemPopOverPage {
  item: any;
  promotion: any;

  constructor(
    public navParams: NavParams, public viewCtrl: ViewController, public events: Events, 
    public userProvider: UserProvider, public itemProvider: ItemProvider, 
    public loadingCtrl: LoadingController, private promotionProvider: PromotionsProvider
  ) {
    this.item = this.navParams.get('item');
    this.promotion = this.navParams.get('promotion');

  }

  deletePromotion(){
    let loader = this.loadingCtrl.create({
      content: 'Borrando promoción ...',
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
