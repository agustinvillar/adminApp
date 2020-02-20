import { Component } from '@angular/core';
import { IonicPage, NavController, NavParams, ModalController } from 'ionic-angular';
import { GeneralProvider } from '../../providers/API/general/general';

/**
 * Generated class for the ModalPaymentsinfoPage page.
 *
 * See https://ionicframework.com/docs/components/#navigation for more info on
 * Ionic pages and navigation.
 */

@Component({
  selector: 'page-modal-paymentsinfo',
  templateUrl: 'modal-paymentsinfo.html',
})
export class ModalPaymentsinfoPage {

  paymentQty: number;

  constructor(public navCtrl: NavController, public navParams: NavParams, public generalProvider: GeneralProvider,
    private ModalCtrl: ModalController) {
  }

  getPayments(paymentQty) {
    this.generalProvider.getPaymentsList(paymentQty).then(graphics => {
      console.log('pagos', graphics);
    }).catch(ex => {
      console.log(ex);
    })

  }

}