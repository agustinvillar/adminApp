import { Component } from '@angular/core';
import { Events, NavController, NavParams, ViewController } from 'ionic-angular';
import { AdminPaymentStatus } from '../../app/enums';
import { AdminTableOrder } from '../../models/adminTableOrder';
import { ModalPage } from '../abstracts/modal';

/**
 * Generated class for the ModalManualDetailsPage page.
 *
 * See https://ionicframework.com/docs/components/#navigation for more info on
 * Ionic pages and navigation.
 */
@Component({
  selector: 'page-modal-manual-details',
  templateUrl: 'modal-manual-details.html',
})
export class ModalManualDetailsPage extends ModalPage{
  adminTableOrder:AdminTableOrder;
  enumPaymentStatus = AdminPaymentStatus;

  constructor(public navCtrl: NavController, public navParams: NavParams,
    public viewCtrl: ViewController, public events: Events) {
    super(viewCtrl, events)
  }

  ionViewDidLoad() {
    this.adminTableOrder = this.navParams.get("adminTableOrder");
  }

  reOpenTable(){
    
  }

  dismiss() {
    this.viewCtrl.dismiss();
  }

}
