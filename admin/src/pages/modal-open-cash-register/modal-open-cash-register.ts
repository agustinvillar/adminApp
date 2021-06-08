import { Component } from '@angular/core';
import { NavController, NavParams, ViewController } from 'ionic-angular';
import moment from 'moment';
import { CashActionType } from '../../app/enums';
import { GeneralProvider } from '../../providers/API/general/general';
import { CashRegisterProvider } from '../../providers/cashRegister/cashRegister';
import { CommonCodeProvider } from '../../providers/common-code/common-code';
import { CURRENCY_UNITS } from '../../providers/constants';
import { LoadingProvider } from '../../providers/loading/loading';
import { UserProvider } from '../../providers/user/user';

/**
 * Generated class for the ModalOpenCashRegisterPage page.
 *
 * See https://ionicframework.com/docs/components/#navigation for more info on
 * Ionic pages and navigation.
 */
@Component({
  selector: 'page-modal-open-cash-register',
  templateUrl: 'modal-open-cash-register.html',
})
export class ModalOpenCashRegisterPage {
  currencyArray;
  total: number = 0;
  addByUnit: boolean = true;

  constructor(public navCtrl: NavController, public navParams: NavParams, private commonProvider: CommonCodeProvider,
    private viewCtrl: ViewController, private generalProvider: GeneralProvider,
    private userProvider: UserProvider, private cashRegisterProvider: CashRegisterProvider,
    private loadingProvider: LoadingProvider) {
    this.currencyArray = this.commonProvider.cloneArray(CURRENCY_UNITS);
  }

  calculateTotal() {
    this.total = 0;
    for (let currency of this.currencyArray) {
      if (currency.qty > 0) {
        this.total += Number(currency.name) * currency.qty;
      }
    }
  }

  async openCash() {
    this.loadingProvider.present("Abriendo la caja...");
    let cashRegister = await this.cashRegisterProvider.createCashRegisterUser(this.total, this.userProvider.getCurrentUser());
    this.cashRegisterProvider.transactionOpenUserCashRegister(cashRegister).then(res => {
      this.loadingProvider.dismiss();
      this.dismiss();
    }).catch(err => {
      console.log(err);
      this.loadingProvider.dismiss();
      this.commonProvider.showErrorMsg("No se pudo abrir la caja");
    })
  }

  dismiss() {
    this.viewCtrl.dismiss();
  }

}
