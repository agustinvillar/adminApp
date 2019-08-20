import { Component } from '@angular/core';
import { IonicPage, NavController, NavParams } from 'ionic-angular';
import { PromotionsProvider } from '../../providers/promotions/promotions';
import { StoreProvider } from '../../providers/store/store';
import { PromotionsdetailPage } from '../promotionsdetail/promotionsdetail';

/**
 * Generated class for the PromotionsPage page.
 *
 * See https://ionicframework.com/docs/components/#navigation for more info on
 * Ionic pages and navigation.
 */

@Component({
  selector: 'page-promotions',
  templateUrl: 'promotions.html',
})
export class PromotionsPage {
  promotions: any;

  constructor(public navCtrl: NavController, public navParams: NavParams, public promotionsProvider: PromotionsProvider,
    public storeProvider: StoreProvider, public nav: NavController) {
    promotionsProvider.getPromotionsForStore(storeProvider.getCurrent().id).subscribe(promotions =>{
      this.promotions = promotions;
    })
    
  }

  addProm() {
    this.nav.push(PromotionsdetailPage, {promotions: this.promotions});
  }

  viewProm(promotions){
    this.nav.push(PromotionsdetailPage, {promotions: promotions});
  }
}
