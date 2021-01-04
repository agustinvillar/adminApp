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
  name: string = '';
  rut: string = '';
  address: string = '';
  phone: string = '';

  constructor (
    public formBuilder: FormBuilder, public storeProvider: StoreProvider, private logProvider: LogProvider
  ) {
    this.adminForm = formBuilder.group({
      name: new FormControl(this.name, Validators.compose([Validators.pattern('^[a-zA-Z ]*$')])),
      rut: new FormControl(this.rut, Validators.compose([Validators.pattern('^[0-9]*$')])),
      address: new FormControl(this.address, Validators.compose([Validators.pattern('^[a-zA-Z ]*$')])),
      phone: new FormControl(this.phone, Validators.compose([Validators.minLength(7), Validators.maxLength(9), Validators.pattern('^[0-9]+$')]))
    });
    this.store = this.storeProvider.getCurrent();
  }

  validateForm() {
    let controls = this.adminForm.controls;
    if (!this.adminForm.valid) {
      if (!controls.name.valid)
        throw { msg: 'Nombre no válido', dontLog: true };    
      else if (!controls.rut.valid)
        throw { msg: 'RUT no válido', dontLog: true };    
      else if (!controls.phone.valid)
        throw { msg: 'Teléfono no válido', dontLog: true };    
      else if (!controls.address.valid)
        throw { msg: 'Dirección no válida', dontLog: true };
    }
    this.name = controls.name.value;
    this.rut = controls.rut.value;
    this.phone = controls.phone.value;
    this.address = controls.address.value;
  }

  search() {
    try {
      this.validateForm();
    
    } catch (e) {
      if (e.dontLog) return this.errorSwal(e.msg);

      this.errorSwal(e);
      const error: ErrorLog = {
        error: JSON.stringify(e),
        extraData: this.store.id,
        page: "AdminOrderAddPage",
        function: "search S645",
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