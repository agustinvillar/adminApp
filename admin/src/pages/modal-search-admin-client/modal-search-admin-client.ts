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
  allCustomers: Array<AdminCustomer>;

  constructor(public navCtrl: NavController, public navParams: NavParams,
    public viewCtrl: ViewController, public events: Events,
    public formBuilder: FormBuilder, private commonProvider: CommonCodeProvider,
    private loadingProvider: LoadingProvider, private adminCustomersProvider: AdminCustomersProvider) {
    this.adminForm = this.formBuilder.group({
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

    this.adminCustomersProvider.getAll().then(res => {
      this.allCustomers = res;
      this.adminCustomer = this.navParams.get('data');
      this.fillWithRecievedSearch();
      this.setFormData();
      this.search();
    })
  }


  fillWithRecievedSearch() {
    this.address = this.adminCustomer.address;
    this.rut = this.adminCustomer.rut;
    this.phone = this.adminCustomer.phone;
    this.name = this.adminCustomer.name;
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
      this.searchInCustomers();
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
    this.setAdminCustomer();
  }

  setFormData() {
    this.adminForm.controls.name.setValue(this.name || '');
    this.adminForm.controls.rut.setValue(this.rut || '');
    this.adminForm.controls.phone.setValue(this.phone || '');
    this.adminForm.controls.address.setValue(this.address || '');
  }

  setAdminCustomer() {
    let controls = this.adminForm.controls;
    this.adminCustomer = {
      name: this.commonProvider.normalizeString(controls.name.value),
      rut: controls.rut.value,
      phone: controls.phone.value,
      address: this.commonProvider.normalizeString(controls.address.value)
    }
  }


  searchInCustomers() {
    if(this.allCustomers){
      if (this.adminCustomer.rut) {
        this.searchResults = this.commonProvider.concatArray(this.searchResults, this.allCustomers.filter(cus => {
          return !cus.isDeleted && this.commonProvider.compareSearchStrings(this.adminCustomer.rut.toString(), cus.rut.toString());
        }))
      }
      if (this.adminCustomer.phone) {
        this.searchResults = this.commonProvider.concatArray(this.searchResults, this.allCustomers.filter(cus => {
          return !cus.isDeleted && this.commonProvider.compareSearchStrings(this.adminCustomer.phone.toString(), cus.phone.toString()) && !this.searchResults.find(s => {
            return s.id == cus.id;
          })
        }))
      }
      if (this.adminCustomer.name) {
        this.searchResults = this.commonProvider.concatArray(this.searchResults, this.allCustomers.filter(cus => {
          return !cus.isDeleted && this.commonProvider.compareSearchStrings(cus.name, this.adminCustomer.name) && !this.searchResults.find(s => {
            return s.id == cus.id;
          })
        }))
      }
      if (this.adminCustomer.address) {
        this.searchResults = this.commonProvider.concatArray(this.searchResults, this.allCustomers.filter(cus => {
          return !cus.isDeleted && this.commonProvider.compareSearchStrings(this.adminCustomer.address, cus.address) && !this.searchResults.find(s => {
            return s.id == cus.id;
          })
        }))
      }
    }
  }

}
