import { Component } from '@angular/core';
import { IonicPage, NavController, NavParams } from 'ionic-angular';
import { Subscription } from 'rxjs';
import { CashRegisterGlobal } from '../../models/cashRegisterGlobal';
import { Store } from '../../models/store';
import { CashRegisterProvider } from '../../providers/cashRegister/cashRegister';
import { ADMIN_PAGES } from '../../providers/pages';
import { StoreProvider } from '../../providers/store/store';

@IonicPage()
@Component({
  selector: 'page-cash-historics',
  templateUrl: 'cash-historics.html',
})
export class CashHistoricsPage {
  allCashRegisters: Array<CashRegisterGlobal>;
  store: Store;
  subscriptions: Array<Subscription> = [];

  constructor(public navCtrl: NavController, public navParams: NavParams,
    private cashRegisterProvider: CashRegisterProvider, private storeProvider: StoreProvider) {
    this.store = this.storeProvider.getCurrent();
  }

  ionViewWillLoad() {
    let sub = this.cashRegisterProvider.getHistorical().subscribe(res => {
      if (this.store.currentCashRegister) {
        res = res.filter(c => {
          return c.id != this.store.currentCashRegister.id;
        })
      }
      this.allCashRegisters = res;
    })
    this.subscriptions.push(sub);
  }

  ionViewWillLeave() {
    for (let sub of this.subscriptions) sub.unsubscribe();
  }

  seeCashRegister(cashRegister){
    this.navCtrl.push(ADMIN_PAGES.CASH_REGISTER_PAGE, {historics:cashRegister})
  }

}
