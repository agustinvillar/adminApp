import { Component } from '@angular/core';
import { NavController, NavParams, ActionSheetController, Events, PopoverController } from 'ionic-angular';
import { PromotionsProvider } from '../../providers/promotions/promotions';
import { StoreProvider } from '../../providers/store/store';
import { PromotionsdetailPage } from '../promotionsdetail/promotionsdetail';
import { Store } from '../../models/store';
import { Promotions } from '../../models/promotions';
import { UserProvider } from '../../providers/user/user';
import { GeneralProvider } from '../../providers/API/general/general';
import { PromotionPopOverPage } from '../promotion-pop-over/promotionPopOver';
import { Subscription } from 'rxjs';

@Component({
  selector: 'page-promotions',
  templateUrl: 'promotions.html',
})
export class PromotionsPage {
  store: Store;
  promotions: Array<Promotions>
  subscription:Subscription;

  constructor(
    public navCtrl: NavController, public navParams: NavParams, public promotionsProvider: PromotionsProvider,
    public storeProvider: StoreProvider, public nav: NavController, public actionSheetCtrl: ActionSheetController,
    public events: Events, public userProvider: UserProvider, public generalProvider: GeneralProvider,
    public popoverCtrl: PopoverController
  ) {
    this.promotions = storeProvider.getPromotions();
    for (let i = 0; i < this.promotions.length; i++) {
      if (this.generalProvider.getCalculatedTime().isAfter(this.promotions[i].dateTo)) {
        storeProvider.removePromotion(this.promotions[i]);
      }
    }
  }

  viewProm(promotion) {
    this.nav.push(PromotionsdetailPage, { promotion: promotion });
    this.promotions = this.storeProvider.getPromotions();
  }
  addProm() {
    this.nav.push(PromotionsdetailPage, { promotions: this.promotions });
    this.promotions = this.storeProvider.getPromotions();

  }
  
  showOptions(promotion) {
    let actionSheet = this.actionSheetCtrl.create({
      title: 'Acción',
      buttons: [
        {
          text: 'Eliminar',
          role: 'destructive',
          handler: () => {
            this.storeProvider.removePromotion(promotion);
            this.promotions = this.storeProvider.getPromotions();
          }
        }, {
          text: 'Cancelar',
          role: 'cancel',
          handler: () => {
          }
        }
      ]
    });
    actionSheet.present();
  }
  
  chooseFile() {
    document.getElementById('item-thumb').click();
  }
  presentPopover(myEvent, promotion) {
    let popover = this.popoverCtrl.create(PromotionPopOverPage, { promotion: promotion });
    popover.present({
      ev: myEvent,
    })
  }
  
  ionViewWillEnter() {
    this.subscription = this.storeProvider.storeSubject.subscribe(res => {
      this.promotions = this.storeProvider.getPromotions();
      for (let i = 0; i < this.promotions.length; i++) {
        if (this.generalProvider.getCalculatedTime().isAfter(this.promotions[i].dateTo)) {
          this.storeProvider.removePromotion(this.promotions[i]);
        }
      }
    });
  }
  ionViewDidLeave() {
    if (this.subscription) this.subscription.unsubscribe();
  }
}
