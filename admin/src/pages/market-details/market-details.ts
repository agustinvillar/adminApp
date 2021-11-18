import { Component } from '@angular/core';
import { IonicPage, NavController, NavParams } from 'ionic-angular';
import { Market } from '../../models/market';
import { GeneralProvider } from '../../providers/API/general/general';
import { CommonCodeProvider } from '../../providers/common-code/common-code';
import { MarketProvider } from '../../providers/market/market';

@IonicPage()
@Component({
  selector: 'page-market-details',
  templateUrl: 'market-details.html',
})
export class MarketDetailsPage {
  market: Market;
  stores: Array<any>;
  public loading: boolean = false;

  constructor(
    public navCtrl: NavController,
    public navParams: NavParams,
    public marketProvider: MarketProvider,
    private commonProvider: CommonCodeProvider,
    public generalProvider: GeneralProvider
  ) {}

  ionViewDidLoad() {
    this.market = this.marketProvider.getMarket();
    this.marketProvider.storesSubject.subscribe((res) => {
      this.stores = res;
      this.loading=true;
      this.checkStoreOpen();
    });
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
