import { Component } from '@angular/core';
import { ModalController, NavController, NavParams } from 'ionic-angular';
import { Subscription } from 'rxjs';
import { CashRegisterResto } from '../../models/CashRegisterResto';
import { CashRegisterUser } from '../../models/CashRegisterUser';
import { CashRegisterProvider } from '../../providers/cashRegister/cashRegister';
import { LoadingProvider } from '../../providers/loading/loading';
import { ModalOpenCashRegisterPage } from '../modal-open-cash-register/modal-open-cash-register';

@Component({
  selector: 'page-cash-register',
  templateUrl: 'cash-register.html',
})
export class CashRegisterPage {
  cashRegisterResto: CashRegisterResto;
  cashRegisterUser: CashRegisterUser;
  subscriptions: Array<Subscription> = [];

  constructor(public navCtrl: NavController, public navParams: NavParams,
    public cashRegisterProvider: CashRegisterProvider, private modalCtrl: ModalController,
    private loadingProvider: LoadingProvider) {
    let sub1 = this.cashRegisterProvider.cashRestoSubject.subscribe(res => {
      this.cashRegisterResto = res;
    })
    this.subscriptions.push(sub1);
    let sub2 = this.cashRegisterProvider.cashUserSubject.subscribe(res => {
      this.cashRegisterUser = res;
    })
    this.subscriptions.push(sub2);
  }

  ionViewWillLeave() {
    if (this.subscriptions) {
      for (let sub of this.subscriptions) {
        sub.unsubscribe();
      }
    }
  }

  async closeCash() {
    await this.loadingProvider.present("cerrando caja");
    await this.cashRegisterProvider.transactionCloseCashRegister(this.cashRegisterUser);
    await this.loadingProvider.dismiss();
  }

  openCash() {
    const modal = this.modalCtrl.create(ModalOpenCashRegisterPage);
    modal.present();
  }

}
