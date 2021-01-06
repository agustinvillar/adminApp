import { Component, Output, EventEmitter } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';

import { AdminCustomer } from '../../models/adminCustomer';
import { ErrorLog } from '../../models/errorlog';
import { Store } from '../../models/store';

import { AdminCustomersProvider } from '../../providers/adminOrders/adminCustomers';
import { CommonCodeProvider } from '../../providers/common-code/common-code';
import { LoadingProvider } from '../../providers/loading/loading';
import { LogProvider } from '../../providers/log/log';
import { StoreProvider } from '../../providers/store/store';

import Swal from 'sweetalert2';

@Component({
  selector: 'adminCustomerForm',
  templateUrl: 'adminCustomerForm.html',
})
export class AdminCustomerFormComponent {
  adminForm: FormGroup;
  formDisabled: boolean = false;

  store: Store;
  name: string = '';
  rut: string = '';
  address: string = '';
  phone: string = '';
  adminCustomer: AdminCustomer;
  
  @Output() setAdminCustomer = new EventEmitter<AdminCustomer>();

  constructor (
    public formBuilder: FormBuilder, private adminCustomersProvider: AdminCustomersProvider, 
    private storeProvider: StoreProvider, private commonCodeProvider: CommonCodeProvider, 
    private loadingProvider: LoadingProvider, private logProvider: LogProvider
  ) {
    this.adminForm = formBuilder.group({
      name: new FormControl(this.name),
      rut: new FormControl(this.rut, Validators.compose([Validators.pattern('^[0-9]*$')])),
      address: new FormControl(this.address),
      phone: new FormControl(this.phone)
    });
    this.store = this.storeProvider.getCurrent();
  }

  emit() {
    this.setAdminCustomer.emit(this.adminCustomer);
  }

  unsetRequiredValidators() {
    this.adminForm.controls.name.setValidators(Validators.compose(
      [Validators.pattern('^[a-zA-Z ]*$')])
    );    
    this.adminForm.controls.address.setValidators(Validators.compose(
      [Validators.pattern('^[0-9a-zA-Z ]*$')])
    );
    this.adminForm.controls.phone.setValidators(Validators.compose(
      [Validators.minLength(7), Validators.maxLength(9), Validators.pattern('^[0-9]+$')])
    );
    this.updateValidators();
  }
  setRequiredValidators() {
    this.adminForm.controls.name.setValidators(Validators.compose(
      [Validators.required, Validators.pattern('^[a-zA-Z ]*$')])
    );
    this.adminForm.controls.address.setValidators(Validators.compose(
      [Validators.required, Validators.pattern('^[0-9a-zA-Z ]*$')])
    );
    this.adminForm.controls.phone.setValidators(Validators.compose(
      [Validators.required, Validators.minLength(7), Validators.maxLength(9), Validators.pattern('^[0-9]+$')])
    );
    this.updateValidators();
  }
  updateValidators() {
    this.adminForm.controls.name.updateValueAndValidity();
    this.adminForm.controls.address.updateValueAndValidity();
    this.adminForm.controls.phone.updateValueAndValidity();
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
    this.adminCustomer = {
      name: this.commonCodeProvider.normalizeString(controls.name.value),
      rut: controls.rut.value,
      phone: controls.phone.value,
      address: this.commonCodeProvider.normalizeString(controls.address.value)      
    }
  }

  setFormData() {
    this.adminForm.controls.name.setValue(this.adminCustomer.name || '');
    this.adminForm.controls.rut.setValue(this.adminCustomer.rut || '');
    this.adminForm.controls.phone.setValue(this.adminCustomer.phone || '');
    this.adminForm.controls.address.setValue(this.adminCustomer.address || '');
  }

  reset() {
    this.adminCustomer = new AdminCustomer();
    this.setFormData();
    this.emit();
    this.formDisabled = false;
  }

  async clientExists(): Promise<AdminCustomer> {
    return await this.adminCustomersProvider.get(this.adminCustomer);
  }

  async search() {
    try {
      this.unsetRequiredValidators();
      this.validateForm();

      await this.loadingProvider.present('Buscando...');
      this.adminCustomer = await this.clientExists();      
      if (!this.adminCustomer) throw({ msg: 'El cliente no existe.', dontLog: true });

      this.setFormData();
      this.formDisabled = true;
      this.emit();      
    } catch (e) {
      if (e.dontLog) return this.errorSwal(e.msg);

      this.errorSwal(e);
      const error: ErrorLog = {
        error: JSON.stringify(e),
        extraData: this.store.id,
        page: "AdminCustomerFormComponent",
        function: "search S645",
        module: "adminApp"
      }
      this.logProvider.addError(error);
      this.logProvider.logErrors(error);
      this.logProvider.sendErrorViaEmail(error);
    }
    this.loadingProvider.dismiss();
  }

  async addClient() {
    try {      
      this.setRequiredValidators();
      this.validateForm();
      this.formDisabled = true;
      
      await this.loadingProvider.present('Guardando...');
      const adminCustomer = await this.clientExists();
      if (adminCustomer) {
        this.adminCustomer = adminCustomer;
        this.setFormData();
        this.emit();
        throw({ msg: 'El cliente ya existe.', dontLog: true });
      }

      await this.adminCustomersProvider.add(this.adminCustomer);
      Swal({ type: 'success', text: 'Cliente agregado' });   
      this.emit();
    } catch (e) {
      if (e.dontLog) return this.errorSwal(e.msg);

      this.errorSwal(e);
      const error: ErrorLog = {
        error: JSON.stringify(e),
        extraData: this.store.id,
        page: "AdminCustomerFormComponent",
        function: "addClient S646",
        module: "adminApp"
      }
      this.logProvider.addError(error);
      this.logProvider.logErrors(error);
      this.logProvider.sendErrorViaEmail(error);
    }
    this.loadingProvider.dismiss();
  }

  async delete() {
    try {
      const swal = await Swal({
        type: 'warning',
        title: '¿Seguro que desea eliminar el cliente?',
        confirmButtonText: 'Eliminar',
        cancelButtonText: 'Cancelar',
        showCancelButton: true
      });
      if (!swal.value) return;
  
      await this.loadingProvider.present('Borrando...');
      await this.adminCustomersProvider.remove(this.adminCustomer);
      Swal({ type: 'success', text: 'Cliente eliminado' });
      this.reset();
    
    } catch(e) {
      this.errorSwal(e);
      const error: ErrorLog = {
        error: JSON.stringify(e),
        extraData: this.store.id,
        page: "AdminCustomerFormComponent",
        function: "delete S647",
        module: "adminApp"
      }
      this.logProvider.addError(error);
      this.logProvider.logErrors(error);
      this.logProvider.sendErrorViaEmail(error);
    }
    this.loadingProvider.dismiss();
  }

  errorSwal(error: string) {
    Swal({
      type: 'error',
      title: 'Error',
      text: error
    });
    return this.loadingProvider.dismiss();
  }
}