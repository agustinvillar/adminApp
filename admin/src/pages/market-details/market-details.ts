import { Component } from '@angular/core';
import { NavController, NavParams } from 'ionic-angular';
import { Market } from '../../models/market';
import { Store } from '../../models/store';
import { GeneralProvider } from '../../providers/API/general/general';
import { CommonCodeProvider } from '../../providers/common-code/common-code';
import { MarketProvider } from '../../providers/market/market';

/**
 * Generated class for the MarketDetailsPage page.
 *
 * See https://ionicframework.com/docs/components/#navigation for more info on
 * Ionic pages and navigation.
 */

@Component({
  selector: 'page-market-details',
  templateUrl: 'market-details.html',
})
export class MarketDetailsPage {
  market: Market;
  stores: Array<any>;

  constructor(public navCtrl: NavController, public navParams: NavParams,
    public marketProvider: MarketProvider, private commonProvider: CommonCodeProvider,
    public generalProvider: GeneralProvider) {
  }

  ionViewDidLoad() {
    this.market = this.marketProvider.getMarket();
    this.marketProvider.storesSubject.subscribe(res => {
      this.stores = res;
      this.checkStoreOpen();
    })
    setTimeout(() => {
      this.checkStoreOpen();
    }, 1000 * 60 * 10);
  }

  checkStoreOpen() {
    let time = this.generalProvider.getCalculatedTime();
    if (this.stores) {
      for (let store of this.stores) {
        store.openStatus = this.commonProvider.storeIsOpen(store, time);
      }
    }
  }

}
