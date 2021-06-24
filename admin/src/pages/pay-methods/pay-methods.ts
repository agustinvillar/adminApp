import { Component } from '@angular/core';
import { NavController, NavParams } from 'ionic-angular';
import { StoreProvider } from '../../providers/store/store';
import { Store } from '../../models/store';
import { SettingProvider } from '../../providers/setting/setting';
import { CommonCodeProvider } from '../../providers/common-code/common-code';
import * as error from '../../providers/errors';
import { LoadingProvider } from '../../providers/loading/loading';

/**
 * Generated class for the PayMethodsPage page.
 *
 * See https://ionicframework.com/docs/components/#navigation for more info on
 * Ionic pages and navigation.
 */

@Component({
  selector: 'page-pay-methods',
  templateUrl: 'pay-methods.html',
})
export class PayMethodsPage {
  store: Store;
  methods = ['Débito', 'Crédito'];
  cardAcquirers: any;
  selectedCardAcquirer: string;
  cardName: string;
  payMethod: string;

  constructor(public navCtrl: NavController, public navParams: NavParams,
    private storeProvider: StoreProvider, private settingsProvider: SettingProvider,
    private commonProvider: CommonCodeProvider, private loadingProvider: LoadingProvider) {
    this.store = this.storeProvider.getCurrent();
    if (!this.store.payMethods) this.store.payMethods = [{ cash: true, cardName: null, acquirer: null, method: null }];
    this.settingsProvider.getCardAcquirers().then(res => {
      if (res) this.cardAcquirers = res;
    })

  }

  addCard() {
    try {
      this.validate();
      this.loadingProvider.present('Agregando método...');
      let copyArray = this.commonProvider.cloneArray(this.store.payMethods);
      copyArray.push({
        id:Date.now(),
        cash: false,
        acquirer: this.selectedCardAcquirer,
        method: this.payMethod,
        cardName: this.cardName ? this.cardName : null
      });
      this.storeProvider.updatePayMethods(copyArray).then(res => {
        this.store.payMethods = copyArray;
        this.loadingProvider.dismiss();
      })
    } catch (err) {
      this.commonProvider.showErrorMsg(err);
    }
  }

  delete(i) {
    this.loadingProvider.present('Borrando método...');
    let copyArray = this.commonProvider.cloneArray(this.store.payMethods);
    copyArray.splice(i, 1);
    this.storeProvider.updatePayMethods(copyArray).then(res => {
      this.store.payMethods = copyArray;
      this.loadingProvider.dismiss();
    })
  }

  validate() {
    if (!this.selectedCardAcquirer) throw error.ERROR_SELECT_ACQUIRER;
    if (!this.payMethod) throw error.ERROR_SELECT_METHOD;
  }

  ionViewDidLoad() {

  }

}
