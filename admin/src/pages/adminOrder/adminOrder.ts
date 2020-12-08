import { Component } from '@angular/core';
import { NavController } from 'ionic-angular';
import { MatTableDataSource } from '@angular/material';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';

import { AdminOrderType } from '../../app/enums';
import { AdminOrder } from '../../models/adminOrder';
import { ErrorLog } from '../../models/errorlog';
import { Store } from '../../models/store';

import { LogProvider } from '../../providers/log/log';
import { StoreProvider } from '../../providers/store/store';

import Swal from 'sweetalert2';
import { AdminOrderDetailPage } from '../adminOrderDetail/AdminOrderDetail';

@Component({
  selector: 'page-adminorder',
  templateUrl: 'adminOrder.html',
})
export class AdminOrderPage {
  segments = AdminOrderType;
  currentSegment: AdminOrderType = AdminOrderType.TAKE_AWAY;
  adminForm: FormGroup;
  dataSource: MatTableDataSource<AdminOrder>;

  store: Store;
  userAddress: string;
  userPhone: string;

  constructor (
    public formBuilder: FormBuilder, public nav: NavController, 
    public storeProvider: StoreProvider, private logProvider: LogProvider
  ) {
    this.adminForm = formBuilder.group({
      userAddress: new FormControl(this.userAddress, Validators.compose([Validators.pattern('^[a-zA-Z ]*$')])),
      userPhone: new FormControl(this.userPhone, Validators.compose([Validators.minLength(7), Validators.maxLength(9), Validators.pattern('^[0-9]+$')]))
    });

    this.store = this.storeProvider.getCurrent();
    this.userAddress = '';
    this.userPhone = '';
    this.search();
  }

  filterAdminOrders($event) {

  }

  add() {
    this.nav.push(AdminOrderDetailPage);    
  }

  validateForm() {
    let controls = this.adminForm.controls;
    if (!this.adminForm.valid) {
      if (!controls.userPhone.valid)
        throw 'Teléfono no válido';
      else if (!controls.userAddress.valid)
        throw 'Dirección no válida';
    }
    this.userPhone = controls.userPhone.value;
    this.userAddress = controls.userAddress.value;
  }

  search() {
    try {
      this.validateForm();
      const orders: AdminOrder[] = [];
      this.dataSource = new MatTableDataSource(orders);
    }
    catch (e) {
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
  }

  errorSwal(error: string) {
    return Swal({
      type: 'error',
      title: 'Error',
      text: error
    });
  }
}