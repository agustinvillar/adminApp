import { Component } from '@angular/core';
import { NavController, NavParams, ViewController, Events } from 'ionic-angular';
import { ModalPage } from '../abstracts/modal';
import { AdminOrder } from '../../models/adminOrder';
import { Store } from '../../models/store';
import { LoadingProvider } from '../../providers/loading/loading';

/**
 * Generated class for the ModalPayAdminOrderPage page.
 *
 * See https://ionicframework.com/docs/components/#navigation for more info on
 * Ionic pages and navigation.
 */
@Component({
  selector: 'page-modal-pay-admin-order',
  templateUrl: 'modal-pay-admin-order.html',
})
export class ModalPayAdminOrderPage extends ModalPage{
  adminOrder:AdminOrder;
  store:Store;

  constructor(public navCtrl: NavController, public navParams: NavParams,
    public viewCtrl: ViewController, public events: Events, 
    public loadingProvider:LoadingProvider) {
    super(viewCtrl, events)
   this.events.subscribe('adminPayment', (res)=>{
    this.dismiss();
    this.loadingProvider.dismiss();
    this.events.unsubscribe('adminPayment');
    });
    this.adminOrder = this.navParams.get('adminOrder');
  }

  ionViewWillLeave() {
    this.events.unsubscribe('adminPayment');
  }

  dismiss(){
    this.viewCtrl.dismiss();
  }

}
