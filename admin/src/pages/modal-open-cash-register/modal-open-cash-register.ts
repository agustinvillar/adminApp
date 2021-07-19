import { Component } from "@angular/core";
import { IonicPage, NavController, NavParams, ViewController } from "ionic-angular";
import { GeneralProvider } from "../../providers/API/general/general";
import { CashRegisterProvider } from "../../providers/cashRegister/cashRegister";
import { CommonCodeProvider } from "../../providers/common-code/common-code";
import { CURRENCY_UNITS } from "../../providers/constants";
import { LoadingProvider } from "../../providers/loading/loading";
import { StoreProvider } from "../../providers/store/store";
import { UserProvider } from "../../providers/user/user";

@IonicPage()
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
    private loadingProvider: LoadingProvider, private storeProvider:StoreProvider) {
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
    let cashRegister = await this.cashRegisterProvider.createCashRegister(this.userProvider.getCurrentUser(), this.storeProvider.getCurrent().currentCashRegister.id);
    this.cashRegisterProvider.transactionOpenCashRegister(cashRegister, this.total).then(res => {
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
