import { Component } from '@angular/core';
import { NavController, NavParams } from 'ionic-angular';

@Component({
  selector: 'page-modal-emitted-invoice',
  templateUrl: 'modal-emitted-invoice.html',
})
export class ModalEmittedInvoicePage {

  constructor(public navCtrl: NavController, public navParams: NavParams) {
  }

  ionViewDidLoad() {
    console.log('ionViewDidLoad ModalEmittedInvoicePage');
  }

}
