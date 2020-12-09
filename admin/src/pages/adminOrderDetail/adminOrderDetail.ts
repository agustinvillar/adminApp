import { Component } from '@angular/core';
import { NavParams, ViewController } from 'ionic-angular';

import { Store } from '../../models/store';
import { StoreProvider } from '../../providers/store/store';

import Swal from 'sweetalert2';
import { AdminOrder } from '../../models/adminOrder';

@Component({
  selector: 'page-adminorderdetail',
  templateUrl: 'adminOrderDetail.html',
})
export class AdminOrderDetailPage {
  order: AdminOrder;

  store: Store;
  userAddress: string;
  userPhone: string;

  constructor (
    public viewCtrl: ViewController, public navParams: NavParams, public storeProvider: StoreProvider
  ) {
    this.order = navParams.get('order');
    this.store = this.storeProvider.getCurrent();
  }

  errorSwal(error: string) {
    return Swal({
      type: 'error',
      title: 'Error',
      text: error
    });
  }

  dismiss() {
    this.viewCtrl.dismiss();
  }
}