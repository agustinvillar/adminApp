import { Component } from '@angular/core';
import { NavController, NavParams } from 'ionic-angular';
import { Subscription } from 'rxjs';
import { CashRegister } from '../../models/cashRegister';
import { Store } from '../../models/store';
import { CashRegisterProvider } from '../../providers/cashRegister/cashRegister';
import { CommonCodeProvider } from '../../providers/common-code/common-code';
import { LoadingProvider } from '../../providers/loading/loading';
import { StoreProvider } from '../../providers/store/store';
import { UserProvider } from '../../providers/user/user';
import { CloseCashRegisterPage } from '../close-cash-register/close-cash-register';

@Component({
  selector: 'page-cash-register',
  templateUrl: 'cash-register.html',
})
export class CashRegisterPage {
  store: Store;
  allCashRegisters: Array<CashRegister>;
  subscriptions: Array<Subscription> = [];

  constructor(public navCtrl: NavController, public navParams: NavParams, public loadingProvider: LoadingProvider,
    private commonProvider: CommonCodeProvider,
    private storeProvider: StoreProvider, private cashRegisterProvider: CashRegisterProvider,
    private userProvider: UserProvider) {
  }


  ionViewWillLoad() {
    let sub1 = this.storeProvider.storeSubject.subscribe(store => this.store = store)
    this.subscriptions.push(sub1);
    let sub2 = this.cashRegisterProvider.allCashSubject.subscribe(allCash => {
      this.allCashRegisters = allCash.sort((a, b) => {
        if (a.closed && !b.closed) return 1;
        else if (!a.closed && b.closed) return -1;
        else return 0;
      })
    });
    this.subscriptions.push(sub2);
  }

  ionViewWillLeave() {
    for (let sub of this.subscriptions) sub.unsubscribe();
  }

  async openCash() {
    await this.loadingProvider.present("Habilitando cajas...")
    await this.cashRegisterProvider.transactionOpenCashRegisterGlobal(this.userProvider.getCurrentUser()).catch(err => {
      if (err.systemError) this.commonProvider.showErrorMsg(err.msg);
      else this.commonProvider.showErrorMsg('Ha ocurrido un error!');
      this.loadingProvider.dismiss();
    })
    await this.loadingProvider.dismiss();
  }

  async closeCash(cashRegister) {
    await this.loadingProvider.present("iniciando cierre...");
    await this.cashRegisterProvider.isClosingCashRegister(cashRegister.id, true);
    this.navCtrl.push(CloseCashRegisterPage, { cashRegister: cashRegister });
    this.loadingProvider.dismiss();
  }

}
