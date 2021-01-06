import { Component } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';

import { AdminCustomer } from '../../models/adminCustomer';
import { Store } from '../../models/store';
import { StoreProvider } from '../../providers/store/store';

import Swal from 'sweetalert2';

@Component({
  selector: 'page-adminorderadd',
  templateUrl: 'adminOrderAdd.html',
})
export class AdminOrderAddPage {
  orderForm: FormGroup;
  store: Store;
  adminCustomer: AdminCustomer;
  hour: string;

  constructor (
    public formBuilder: FormBuilder, public storeProvider: StoreProvider
  ) {
    this.orderForm = formBuilder.group({
      hour: new FormControl(this.hour, Validators.compose([Validators.required])),      
    });
    this.store = this.storeProvider.getCurrent();
  }

  setCustomer(adminCustomer: AdminCustomer) {
    this.adminCustomer = adminCustomer;
  }

  setHour(hour: string) {
    this.hour = hour;
  }

  errorSwal(error: string) {
    return Swal({
      type: 'error',
      title: 'Error',
      text: error
    });
  }
}