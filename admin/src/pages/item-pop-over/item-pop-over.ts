import { Component } from '@angular/core';
import { NavParams, LoadingController, Events, ViewController } from 'ionic-angular';
import { ItemProvider } from '../../providers/item/item';
import { UserProvider } from '../../providers/user/user';
import { PromotionsProvider } from '../../providers/promotions/promotions';
import { StoreProvider } from '../../providers/store/store';

@Component({
  selector: 'page-item-pop-over',
  templateUrl: 'item-pop-over.html',
})
export class ItemPopOverPage {
  item: any;
  promotion: any;
  categoryStore: any;

  constructor(
    public navParams: NavParams, public viewCtrl: ViewController, public events: Events, 
    public userProvider: UserProvider, public itemProvider: ItemProvider, 
    public loadingCtrl: LoadingController, private promotionProvider: PromotionsProvider,
    private storeProvider: StoreProvider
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
    if(this.item.pendingAproval){
     let cat = this.storeProvider.getCategories().find(cs => cs.id == this.item.categoryId)
     cat.pendingItems -= 1
     this.storeProvider.updateCategoryStore(cat);
     this.itemProvider.removePending(this.item.id);
    }
    this.itemProvider.remove(this.item.id);
    loader.dismiss();
    this.viewCtrl.dismiss();
  }

  deactivate(){
    this.itemProvider.updateActive(this.item.id, false);
    if(this.item.pendingAproval){
      this.itemProvider.updatePendingIsActive(this.item.id, false);
    }
    this.viewCtrl.dismiss();
  }

  activate(){
    this.itemProvider.updateActive(this.item.id, true);
    if(this.item.pendingAproval){
      this.itemProvider.updatePendingIsActive(this.item.id, true);
    }
    this.viewCtrl.dismiss();
  }
}
