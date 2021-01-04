import { Component } from '@angular/core';
import { ModalController, NavController } from 'ionic-angular';
import { MatTableDataSource } from '@angular/material';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';

import { AdminOrderType } from '../../app/enums';
import { AdminOrder } from '../../models/adminOrder';
import { ErrorLog } from '../../models/errorlog';
import { Store } from '../../models/store';

import { AdminOrdersProvider } from '../../providers/adminOrders/adminOrders';
import { LoadingProvider } from '../../providers/loading/loading';
import { LogProvider } from '../../providers/log/log';
import { StoreProvider } from '../../providers/store/store';

import { AdminOrderAddPage } from '../adminOrderAdd/adminOrderAdd';
import { AdminOrderDetailPage } from '../adminOrderDetail/AdminOrderDetail';
import Swal from 'sweetalert2';
import { Subscription } from 'rxjs';

@Component({
  selector: 'page-adminorder',
  templateUrl: 'adminOrder.html',
})
export class AdminOrderPage {
  subscriptions: Subscription[] = [];
  segments = AdminOrderType;
  currentSegment: AdminOrderType = AdminOrderType.TAKE_AWAY;
  adminForm: FormGroup;
  allOrders: AdminOrder[];
  ordersToShow: AdminOrder[];
  searchingOrders: boolean = false;
  
  dataSource: MatTableDataSource<AdminOrder>;
  displayedColumns: string[] = [
    'orderNumber', 'date', 'hour', 'phone', 'address', 'status', 'total'
  ];

  store: Store;
  address: string = '';
  phone: string = '';

  constructor (
    public formBuilder: FormBuilder, public nav: NavController, public modalCtrl: ModalController,
    private adminOrdersProvider: AdminOrdersProvider, public storeProvider: StoreProvider, 
    public loadingProvider: LoadingProvider, private logProvider: LogProvider
  ) {
    this.adminForm = formBuilder.group({
      address: new FormControl(this.address, Validators.compose([Validators.pattern('^[a-zA-Z 0-9]*$')])),
      phone: new FormControl(this.phone, Validators.compose([Validators.pattern('^[0-9]+$')]))
    });

    this.store = this.storeProvider.getCurrent();
    this.adminOrdersProvider.initOrderListeners(this.store.id);
  }
  
  ionViewWillEnter() {
    const sub = this.adminOrdersProvider.adminOrdersSubject.subscribe(async orders => {
      this.allOrders = orders;   
      this.allOrders.length ? this.getOrders() : this.ordersToShow = [];
    }); 
    this.subscriptions.push(sub);
  }

  add() {
    this.nav.push(AdminOrderAddPage);    
  }
  view(order: AdminOrder) {
    this.modalCtrl.create(AdminOrderDetailPage, { order: order }).present();
  }

  async getOrders() {
    this.loadingProvider.present('Cargando órdenes...');
    this.ordersToShow = this.allOrders;
    if (this.searchingOrders) await this.searchOrders();
    this.filterAdminOrders();
    this.loadingProvider.dismiss();
  }

  searchOrders() {
    if (this.address) {
      this.ordersToShow = this.ordersToShow.filter((order: AdminOrder) => 
        order.adminCustomer.address.toUpperCase().includes(this.address.toUpperCase())
      );
    }
    if (this.phone) {
      this.ordersToShow = this.ordersToShow.filter((order: AdminOrder) => 
        order.adminCustomer.phone.toString().includes(this.phone.toString())
      );      
    }    
  }

  filterAdminOrders() {
    const orders = this.ordersToShow.filter((order: AdminOrder) => {
      return order.type === this.currentSegment;
    });
    this.dataSource = new MatTableDataSource(orders);   
  }

  validateForm() {
    let controls = this.adminForm.controls;
    if (!this.adminForm.valid) {
      if (!controls.phone.valid)
        throw { msg: 'Teléfono no válido', dontLog: true };
      else if (!controls.address.valid)
        throw { msg: 'Dirección no válida', dontLog: true };
    }
    this.phone = controls.phone.value;
    this.address = controls.address.value;
  }

  async search() {
    try {
      this.validateForm();
      this.searchingOrders = Boolean(this.phone || this.address);
      this.getOrders();
    } catch (e) {
      if (e.dontLog) return this.errorSwal(e.msg);

      this.errorSwal(e);
      const error: ErrorLog = {
        error: JSON.stringify(e),
        extraData: this.store.id,
        page: "AdminOrderPage",
        function: "search S241",
        module: "adminApp"
      }
      this.logProvider.addError(error);
      this.logProvider.logErrors(error);
      this.logProvider.sendErrorViaEmail(error);
    }
    this.loadingProvider.dismiss();
  }

  errorSwal(error: string) {
    return Swal({
      type: 'error',
      title: 'Error',
      text: error
    });
  }

  ionViewWillLeave() {    
    this.subscriptions.forEach(sub => sub.unsubscribe());
  }
}