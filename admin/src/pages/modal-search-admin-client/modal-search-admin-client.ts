import { Component } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { Events, NavController, NavParams, ViewController } from 'ionic-angular';
import { AdminCustomer } from '../../models/adminCustomer';
import { AdminCustomersProvider } from '../../providers/adminOrders/adminCustomers';
import { CommonCodeProvider } from '../../providers/common-code/common-code';
import { LoadingProvider } from '../../providers/loading/loading';

/**
 * Generated class for the ModalSearchAdminClientPage page.
 *
 * See https://ionicframework.com/docs/components/#navigation for more info on
 * Ionic pages and navigation.
 */

@Component({
  selector: 'page-modal-search-admin-client',
  templateUrl: 'modal-search-admin-client.html',
})
export class ModalSearchAdminClientPage {
  adminForm: FormGroup;
  name: string = '';
  rut: string = '';
  address: string = '';
  phone: string = '';
  readonly RUT_LENGTH = 9;
  readonly PHONE_MIN = 1000000;
  readonly PHONE_MAX = 999999999;
  adminCustomer: AdminCustomer;
  searchResults: Array<AdminCustomer>;

  constructor(public navCtrl: NavController, public navParams: NavParams,
    public viewCtrl: ViewController, public events: Events,
    public formBuilder: FormBuilder, private commonProvider: CommonCodeProvider,
    private loadingProvider: LoadingProvider, private adminCustomersProvider: AdminCustomersProvider) {
    this.adminForm = formBuilder.group({
      name: new FormControl(this.name),
      rut: new FormControl(
        this.rut,
        Validators.compose([
          Validators.minLength(this.RUT_LENGTH),
          Validators.maxLength(this.RUT_LENGTH),
          Validators.pattern('^[0-9]*$')
        ])
      ),
      address: new FormControl(this.address),
      phone: new FormControl(this.phone)
    });
  }

  setCustomer(customer) {
    this.viewCtrl.dismiss({ customer: customer });
  }

  dismiss() {
    this.viewCtrl.dismiss();
  }

  async search() {
    this.searchResults = [];
    try {
      this.validateForm();
      await this.loadingProvider.present('Buscando...');
      this.searchResults = await this.adminCustomersProvider.search(this.adminCustomer);
    } catch (e) {
      console.log(e);
      if (e.msg) this.commonProvider.showErrorMsg(e.msg);
    }
    this.loadingProvider.dismiss();
  }

  validateForm() {
    let controls = this.adminForm.controls;
    if (!this.adminForm.valid) {
      if (!controls.name.valid)
        throw { msg: 'Nombre no válido' };
      else if (!controls.rut.valid)
        throw { msg: 'RUT no válido' };
      else if (!controls.address.valid)
        throw { msg: 'Dirección no válida' };
      else if (!controls.phone.valid)
        throw { msg: 'Teléfono no válido' };
    }
    this.adminCustomer = {
      name: this.commonProvider.normalizeString(controls.name.value),
      rut: controls.rut.value,
      phone: controls.phone.value,
      address: this.commonProvider.normalizeString(controls.address.value)
    }
  }

}
