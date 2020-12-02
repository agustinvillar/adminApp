import { Component } from '@angular/core';
import { IonicPage, NavController, NavParams, ViewController, Events } from 'ionic-angular';
import { ModalPage } from '../abstracts/modal';

/**
 * Generated class for the ModalAdministrateTablePage page.
 *
 * See https://ionicframework.com/docs/components/#navigation for more info on
 * Ionic pages and navigation.
 */
@Component({
  selector: 'page-modal-administrate-table',
  templateUrl: 'modal-administrate-table.html',
})
export class ModalAdministrateTablePage extends ModalPage{

  constructor(public navCtrl: NavController, public navParams: NavParams,
    public viewCtrl: ViewController, public events: Events,) {
    super(viewCtrl, events)
  }

  dismiss(){

  }

  ionViewDidLoad() {
    console.log('ionViewDidLoad ModalAdministrateTablePage');
  }

}
