import { Component, Input, Output, EventEmitter } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';

import { AdminCustomer } from '../../models/adminCustomer';

import { AdminCustomersProvider } from '../../providers/adminOrders/adminCustomers';
import { CommonCodeProvider } from '../../providers/common-code/common-code';
import { LoadingProvider } from '../../providers/loading/loading';
import { LogProvider } from '../../providers/log/log';

import Swal from 'sweetalert2';
import { ModalController } from 'ionic-angular';
import { ModalSearchAdminClientPage } from '../../pages/modal-search-admin-client/modal-search-admin-client';
import { InvoiceProvider } from '../../providers/API/invoice/invoice';
import { RUT_LENGTH } from '../../providers/constants';
import { ADMIN_PAGES } from '../../providers/pages';

@Component({
  selector: 'adminCustomerForm',
  templateUrl: 'adminCustomerForm.html',
})
export class AdminCustomerFormComponent {
  adminForm: FormGroup;
  formDisabled: boolean = false;

  name: string = '';
  rut: string = '';
  address: string = '';
  phone: string = '';

  alphaNumericRegEx: string;
  readonly PHONE_MIN = 1000000;
  readonly PHONE_MAX = 999999999;

  @Input() adminCustomer: AdminCustomer;
  @Output() setAdminCustomer = new EventEmitter<AdminCustomer>();

  constructor(
    public formBuilder: FormBuilder, private adminCustomersProvider: AdminCustomersProvider,
    private commonCodeProvider: CommonCodeProvider, private loadingProvider: LoadingProvider,
    private logProvider: LogProvider, private modalCtrl: ModalController,
    private invoiceProvider: InvoiceProvider,
  ) {
    this.adminForm = formBuilder.group({
      name: new FormControl(this.name),
      rut: new FormControl(
        this.rut,
        Validators.compose([
          Validators.minLength(RUT_LENGTH),
          Validators.maxLength(RUT_LENGTH),
          Validators.pattern('^[0-9]*$')
        ])
      ),
      address: new FormControl(this.address),
      phone: new FormControl(this.phone)
    });

    this.alphaNumericRegEx = this.commonCodeProvider.alphaNumericRegEx();
  }

  ngOnInit() {
    if (this.adminCustomer) {
      this.setFormData();
      this.disableForm();
    }
  }

  async emit() {
    try {
      if (this.adminCustomer && this.adminCustomer.rut && this.adminCustomer.rut != "")
        await this.invoiceProvider.validateRUT(this.adminCustomer.rut);
      this.setAdminCustomer.emit(this.adminCustomer);
    } catch (err) {
      this.enableForm();
      this.commonCodeProvider.showErrorMsg('El rut no es valido: ' + err.error && err.error.Message ? err.error.Message : "");
    }
  }

  enableForm() {
    this.formDisabled = false;
    this.adminForm.controls['name'].enable();
    this.adminForm.controls['rut'].enable();
    this.adminForm.controls['address'].enable();
    this.adminForm.controls['phone'].enable();
  }
  disableForm() {
    this.formDisabled = true;
    this.adminForm.controls['name'].disable();
    this.adminForm.controls['rut'].disable();
    this.adminForm.controls['address'].disable();
    this.adminForm.controls['phone'].disable();
  }

  unsetRequiredValidators() {
    this.adminForm.controls.name.setValidators(Validators.compose(
      [Validators.pattern(this.alphaNumericRegEx)])
    );
    this.adminForm.controls.address.setValidators(Validators.compose(
      [Validators.pattern(this.alphaNumericRegEx)])
    );
    this.adminForm.controls.phone.setValidators(Validators.compose(
      [Validators.min(this.PHONE_MIN), Validators.max(this.PHONE_MAX), Validators.pattern('^[0-9]+$')])
    );
    this.updateValidators();
  }
  setRequiredValidators() {
    this.adminForm.controls.name.setValidators(Validators.compose(
      [Validators.required, Validators.pattern(this.alphaNumericRegEx)])
    );
    this.adminForm.controls.address.setValidators(Validators.compose(
      [Validators.pattern(this.alphaNumericRegEx)])
    );
    this.adminForm.controls.phone.setValidators(Validators.compose(
      [Validators.required, Validators.min(this.PHONE_MIN), Validators.max(this.PHONE_MAX), Validators.pattern('^[0-9]+$')])
    );
    this.updateValidators();
  }
  updateValidators() {
    this.adminForm.controls.name.updateValueAndValidity();
    this.adminForm.controls.address.updateValueAndValidity();
    this.adminForm.controls.phone.updateValueAndValidity();
  }

  validateRut(rut) {
    if (rut.length != 12) {
      return false;
    }
    if (!/^([0-9])*$/.test(rut)) {
      return false;
    }
    var dc = rut.substr(11, 1);
    var rut = rut.substr(0, 11);
    var total = 0;
    var factor = 2;
    for (let i = 10; i >= 0; i--) {
      total += (factor * rut.substr(i, 1));
      factor = (factor == 9) ? 2 : ++factor;
    }
    var dv = 11 - (total % 11);
    if (dv == 11) {
      dv = 0;
    } else if (dv == 10) {
      dv = 1;
    }
    if (dv == dc) {
      return true;
    }
    return false;
  }

  validateForm() {
    let controls = this.adminForm.controls;
    if (!this.adminForm.valid) {
      if (!controls.name.valid)
        throw { msg: 'Nombre no válido', dontLog: true };
      else if (!controls.rut.valid)
        throw { msg: 'RUT no válido', dontLog: true };
      else if (!controls.address.valid)
        throw { msg: 'Dirección no válida', dontLog: true };
      else if (!controls.phone.valid)
        throw { msg: 'Teléfono no válido', dontLog: true };
    }
    if (this.rut && !this.validateRut(this.rut)) throw { msg: 'RUT no válido', dontLog: true };
    this.adminCustomer = {
      name: this.commonCodeProvider.normalizeString(controls.name.value),
      rut: controls.rut.value,
      phone: controls.phone.value,
      address: this.commonCodeProvider.normalizeString(controls.address.value)
    }
  }

  setFormData() {
    this.adminForm.controls.name.setValue(this.adminCustomer.name || '');
    this.adminForm.controls.rut.setValue(this.adminCustomer.rut || '');
    this.adminForm.controls.phone.setValue(this.adminCustomer.phone || '');
    this.adminForm.controls.address.setValue(this.adminCustomer.address || '');
  }

  reset() {
    this.adminCustomer = new AdminCustomer();
    this.setFormData();
    this.adminCustomer = null;
    this.emit();
    this.enableForm();
  }

  async clientExists(): Promise<AdminCustomer> {
    return await this.adminCustomersProvider.get(this.adminCustomer);
  }

  async search() {
    let controls = this.adminForm.controls;
    let data = {
      name: controls.name.value ? this.commonCodeProvider.normalizeString(controls.name.value) : null,
      rut: controls.rut.value ? controls.rut.value : null,
      phone: controls.phone.value ? controls.phone.value : null,
      address: controls.address.value ? this.commonCodeProvider.normalizeString(controls.address.value) : null,
    }
    const modal = this.modalCtrl.create(ADMIN_PAGES.MODAL_SEARCH_ADMIN_CLIENT_PAGE, { data: data });
    modal.present();
    modal.onDidDismiss((data) => {
      if (data && data.customer) {
        this.adminCustomer = data.customer;
        this.setFormData();
        this.disableForm();
        this.emit();
      }
    });
  }

  async addClient() {
    try {
      this.setRequiredValidators();
      this.validateForm();
      this.disableForm();
      await this.loadingProvider.present('Guardando...');
      const adminCustomer = await this.clientExists();
      if (this.adminCustomer.rut) {
        await this.invoiceProvider.validateRUT(this.adminCustomer.rut);
      }
      if (!adminCustomer) {
        await this.adminCustomersProvider.add(this.adminCustomer);
        Swal({ type: 'success', text: 'Cliente agregado' });
      } else {
        this.adminCustomer = adminCustomer;
        this.errorSwal('El cliente ya existe.');
      }
      this.setFormData();
      this.emit();
    } catch (e) {
      this.enableForm();
      let message = e.msg ? e.msg : e.error && e.error.Message ? e.error.Message : "";
      if (e.dontLog) return this.errorSwal(message);
      this.errorSwal(message);
      this.logProvider.logAdminError("AdminCustomerFormComponent", "addClient S646", e);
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

    } catch (e) {
      this.errorSwal(e);
      this.logProvider.logAdminError("AdminCustomerFormComponent", "delete S647", e);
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