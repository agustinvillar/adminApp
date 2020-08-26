import { Component } from '@angular/core';
import { NavController, NavParams, Events, LoadingController, ViewController } from 'ionic-angular';


@Component({
  selector: 'page-modalViewQR',
  templateUrl: 'modalViewQR.html',
})
export class ModalViewQRPage {
    qrCode?:string;
    fromMarket?:boolean;

  constructor(public nav: NavController, public navParams: NavParams,public viewCtrl: ViewController) {
    this.qrCode = this.navParams.get('qr');
    this.fromMarket = this.navParams.get('market');
  }

  dismiss(){
    this.viewCtrl.dismiss();
  }
  
}
