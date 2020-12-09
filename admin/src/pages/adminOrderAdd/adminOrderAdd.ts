import { Component } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';

import { ErrorLog } from '../../models/errorlog';
import { Store } from '../../models/store';

import { LogProvider } from '../../providers/log/log';
import { StoreProvider } from '../../providers/store/store';

import Swal from 'sweetalert2';

@Component({
  selector: 'page-adminorderadd',
  templateUrl: 'adminOrderAdd.html',
})
export class AdminOrderAddPage {
  adminForm: FormGroup;

  store: Store;
  address: string;
  phone: string;

  constructor (
    public formBuilder: FormBuilder, public storeProvider: StoreProvider, private logProvider: LogProvider
  ) {
    this.adminForm = formBuilder.group({
      address: new FormControl(this.address, Validators.compose([Validators.pattern('^[a-zA-Z ]*$')])),
      phone: new FormControl(this.phone, Validators.compose([Validators.minLength(7), Validators.maxLength(9), Validators.pattern('^[0-9]+$')]))
    });

    this.store = this.storeProvider.getCurrent();
    this.address = '';
    this.phone = '';
    this.search();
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

  search() {
    try {
      this.validateForm();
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

  addClient() {
    
  }

  errorSwal(error: string) {
    return Swal({
      type: 'error',
      title: 'Error',
      text: error
    });
  }
}