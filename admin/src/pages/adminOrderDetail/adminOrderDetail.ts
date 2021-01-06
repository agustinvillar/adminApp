import { Component } from '@angular/core';
import { NavParams, ViewController } from 'ionic-angular';
import Swal from 'sweetalert2';

import { AdminOrder } from '../../models/adminOrder';
import { ErrorLog } from '../../models/errorlog';
import { Store } from '../../models/store';
import { AdminOrdersProvider } from '../../providers/adminOrders/adminOrders';

import { LoadingProvider } from '../../providers/loading/loading';
import { LogProvider } from '../../providers/log/log';
import { StoreProvider } from '../../providers/store/store';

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
    private adminOrdersProvider: AdminOrdersProvider, private storeProvider: StoreProvider, 
    private navParams: NavParams, private viewCtrl: ViewController, private logProvider: LogProvider, 
    private loadingProvider: LoadingProvider    
  ) {
    this.order = this.navParams.get('order');
    this.store = this.storeProvider.getCurrent();
  }

  edit() {
    this.viewCtrl.dismiss({ edit: true });
  }

  async delete() {
    const swal = await Swal({
      type: 'warning',
      title: '¿Desea eliminar el pedido?',
      showCancelButton: true,
      confirmButtonText: 'Eliminar',
      cancelButtonText: 'Cancelar'
    });
    if (!swal.value) return;

    try {
      await this.loadingProvider.present('Eliminando...');
      await this.adminOrdersProvider.deleteOrder(this.order.id);
      this.viewCtrl.dismiss({ filter: true });
      this.loadingProvider.dismiss();
    } catch(e) {
      this.errorSwal(e);
      const error: ErrorLog = {
        error: JSON.stringify(e),
        page: "AdminOrderDetailPage",
        function: "delete D441",
        module: "adminApp"
      }
      this.logProvider.addError(error);
      this.logProvider.logErrors(error);
      this.logProvider.sendErrorViaEmail(error);
    }    
  }

  errorSwal(error: string) {
    Swal({
      type: 'error',
      title: 'Error',
      text: error
    });
    this.loadingProvider.dismiss();
  }

  dismiss() {
    this.viewCtrl.dismiss();
  }
}