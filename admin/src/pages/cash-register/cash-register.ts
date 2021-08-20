import { Component } from '@angular/core';
import { IonicPage, ModalController, NavController, NavParams } from 'ionic-angular';
import { Subscription } from 'rxjs';
import { userType } from '../../app/enums';
import { CashRegister } from '../../models/cashRegister';
import { CashRegisterGlobal } from '../../models/cashRegisterGlobal';
import { Store } from '../../models/store';
import { User } from '../../models/user';
import { CashRegisterProvider } from '../../providers/cashRegister/cashRegister';
import { CommonCodeProvider } from '../../providers/common-code/common-code';
import { LoadingProvider } from '../../providers/loading/loading';
import { ADMIN_PAGES } from '../../providers/pages';
import { StoreProvider } from '../../providers/store/store';
import { UserProvider } from '../../providers/user/user';

@IonicPage()
@Component({
  selector: 'page-cash-register',
  templateUrl: 'cash-register.html',
})
export class CashRegisterPage {
  store: Store;
  allCashRegisters: Array<CashRegister>;
  subscriptions: Array<Subscription> = [];
  myCashRegister: CashRegister;
  user: User;
  historics: CashRegisterGlobal;
  isAdmin:boolean;

  constructor(public navCtrl: NavController, public navParams: NavParams, public loadingProvider: LoadingProvider,
    private commonProvider: CommonCodeProvider,
    private storeProvider: StoreProvider, private cashRegisterProvider: CashRegisterProvider,
    private userProvider: UserProvider, private modalCtrl: ModalController) {
  }

  ionViewWillEnter() {
    this.historics = this.navParams.get('historics');
    this.user = this.userProvider.getCurrentUser();
    this.isAdmin =( this.user.userType == userType.admin || this.user.userType == userType.backoffice);
    if (this.historics) {
      let sub1 = this.cashRegisterProvider.getGlobalCashRegisters(this.historics.id).subscribe(allCash => {
        this.allCashRegisters = this.sortCashRegisters(allCash);
      })
      this.subscriptions.push(sub1);
    } else {
      let sub1 = this.storeProvider.storeSubject.subscribe(store => this.store = store)
      let sub2 = this.cashRegisterProvider.allCashSubject.subscribe(allCash => {
        this.allCashRegisters = this.sortCashRegisters(allCash);
      });
      let sub3 = this.cashRegisterProvider.cashSubject.subscribe(cash => {
        this.myCashRegister = cash;
      })
      this.subscriptions.push(sub1, sub2, sub3);
    }
  }

  sortCashRegisters(allCash) {
    return allCash.sort((a, b) => {
      if (a.casheer.id == this.user.id && b.casheer.id != this.user.id) return -1
      else {
        if (a.closed && !b.closed) return 1;
        else if (!a.closed && b.closed) return -1;
        else return 0;
      }
    })
  }

  ionViewWillLeave() {
    for (let sub of this.subscriptions) sub.unsubscribe();
  }

  openMyCash() {
    const modal = this.modalCtrl.create(ADMIN_PAGES.MODAL_OPEN_CASH_REGISTER_PAGE);
    modal.present();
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

  async seeData(cashRegister) {
    await this.loadingProvider.present("cargando...");
    await this.cashRegisterProvider.isClosingCashRegister(cashRegister.id, true);
    this.navCtrl.push(ADMIN_PAGES.CLOSE_CASH_REGISTER_PAGE, { cashRegister: cashRegister, readOnly: true });
    this.loadingProvider.dismiss();
  }

  async closeCash(cashRegister) {
    await this.loadingProvider.present("iniciando cierre...");
    await this.cashRegisterProvider.isClosingCashRegister(cashRegister.id, true);
    this.navCtrl.push(ADMIN_PAGES.CLOSE_CASH_REGISTER_PAGE, { cashRegister: cashRegister });
    this.loadingProvider.dismiss();
  }

  async seeMovements(myCashRegister) {
    await this.loadingProvider.present("cargando...");
    this.navCtrl.push(ADMIN_PAGES.CLOSE_CASH_REGISTER_PAGE, { cashRegister: myCashRegister, readOnly: true });
    this.loadingProvider.dismiss();
  }

  async closeDay() {
    try {
      for (let cash of this.allCashRegisters) {
        if (!cash.closed) throw 'Cierre todas las cajas individuales antes de cerrar el día';
      }
      await this.loadingProvider.present('cerrando el día...');
      this.navCtrl.push(ADMIN_PAGES.CLOSE_CASH_REGISTER_PAGE, { closingDay: true });
      this.loadingProvider.dismiss();
    } catch (err) {
      this.commonProvider.showErrorMsg(err);
      this.loadingProvider.dismiss();
    }
  }

  seeHistorics() {
    this.navCtrl.push(ADMIN_PAGES.CASH_HISTORICS);
  }


  seeDeliveryCash() {
    this.navCtrl.push(ADMIN_PAGES.CASH_HISTORICS, { delivery: true });
  }
}
