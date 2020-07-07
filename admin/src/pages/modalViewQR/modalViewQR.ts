import { Component } from '@angular/core';
import { NavController, NavParams, Events, LoadingController, ViewController } from 'ionic-angular';


@Component({
  selector: 'page-modalViewQR',
  templateUrl: 'modalViewQR.html',
})
export class ModalViewQRPage {
    qrCode?:string;

  constructor(public nav: NavController, public navParams: NavParams,public viewCtrl: ViewController) {
    this.qrCode = this.navParams.get('qr');
  }

  dismiss(){
    this.viewCtrl.dismiss();
  }
  
}
