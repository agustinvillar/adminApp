import { Component } from '@angular/core';
import { NavController } from 'ionic-angular';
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

import { AdminOrderDetailPage } from '../adminOrderDetail/AdminOrderDetail';
import Swal from 'sweetalert2';

@Component({
  selector: 'page-adminorder',
  templateUrl: 'adminOrder.html',
})
export class AdminOrderPage {
  segments = AdminOrderType;
  currentSegment: AdminOrderType = AdminOrderType.TAKE_AWAY;
  adminForm: FormGroup;
  dataSource: MatTableDataSource<AdminOrder>;
  allOrders: AdminOrder[];
  ordersToShow: AdminOrder[];
  searchingOrders: boolean = false;

  store: Store;
  address: string = '';
  phone: string = '';

  constructor (
    public formBuilder: FormBuilder, public nav: NavController, private adminOrdersProvider: AdminOrdersProvider,
    public storeProvider: StoreProvider, public loadingProvider: LoadingProvider, private logProvider: LogProvider
  ) {
    this.adminForm = formBuilder.group({
      address: new FormControl(this.address, Validators.compose([Validators.pattern('^[a-zA-Z ]*$')])),
      phone: new FormControl(this.phone, Validators.compose([Validators.minLength(7), Validators.maxLength(9), Validators.pattern('^[0-9]+$')]))
    });

    this.store = this.storeProvider.getCurrent();
    this.adminOrdersProvider.initOrderListeners(this.store.id);
  }
  
  ionViewWillEnter() {
    this.adminOrdersProvider.adminOrdersSubject.subscribe(orders => {
      this.allOrders = orders;   
      if (!this.searchingOrders) { this.showAllOrders(); }
    }); 
  }

  add() {
    this.nav.push(AdminOrderDetailPage);    
  }

  showAllOrders() {
    this.ordersToShow = this.allOrders;
    this.filterAdminOrders();
  }

  async searchOrders() {    
    this.ordersToShow = await this.adminOrdersProvider.getOrders({
      storeId: this.store.id,
      phone: this.phone,
      address: this.address
    });
    this.filterAdminOrders();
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
        throw 'Teléfono no válido';
      else if (!controls.address.valid)
        throw 'Dirección no válida';
    }
    this.phone = controls.phone.value;
    this.address = controls.address.value;
  }

  async search() {
    try {
      this.loadingProvider.present('Cargando órdenes...');
      this.validateForm();
      this.searchingOrders = Boolean(this.phone || this.address);
      this.searchingOrders ? await this.searchOrders() : this.showAllOrders();       
    } catch (e) {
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
}