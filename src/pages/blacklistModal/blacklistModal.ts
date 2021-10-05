import { Component } from '@angular/core';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  Validators,
} from '@angular/forms';
import {
  Events,
  IonicPage,
  Loading,
  LoadingController,
  ViewController,
} from 'ionic-angular';
import Swal from 'sweetalert2';
import { BlacklistedCustomer } from '../../models/blacklistedCustomer';
import { Store } from '../../models/store';
import { GeneralProvider } from '../../providers/API/general/general';
import { LogProvider } from '../../providers/log/log';
import { StoreProvider } from '../../providers/store/store';
import { UserProvider } from '../../providers/user/user';
import { ModalPage } from '../abstracts/modal';

@IonicPage()
@Component({
  selector: 'blacklist-modal',
  templateUrl: 'blacklistModal.html',
})
export class BlacklistModal extends ModalPage {
  loading: Loading;
  store: Store;
  newPhone: String;
  newEmail: String;
  newCustomerForm: FormGroup;

  constructor(
    public viewCtrl: ViewController,
    public storeProvider: StoreProvider,
    public userProvider: UserProvider,
    public formBuilder: FormBuilder,
    public events: Events,
    public loadingCtrl: LoadingController,
    public logProvider: LogProvider,
    public generalProvider: GeneralProvider
  ) {
    super(viewCtrl, events);
    this.store = this.storeProvider.getCurrent();
    events.subscribe('StoreUpdated', (store) => {
      this.store = store;
    });

    this.newCustomerForm = formBuilder.group({
      newPhone: new FormControl(
        this.newPhone,
        Validators.compose([
          Validators.required,
          Validators.minLength(7),
          Validators.maxLength(9),
          Validators.pattern('^[0-9]+$'),
        ])
      ),
      newEmail: new FormControl(
        this.newEmail,
        Validators.pattern(
          /^(([^<>()\[\]\\.,;:\s@"]+(\.[^<>()\[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/
        )
      ),
    });
  }

  showLoader() {
    this.loading = this.loadingCtrl.create({
      content: 'Cargando..',
    });
    this.loading.present();
  }
  hideLoader() {
    this.loading.dismiss();
  }

  initBlacklistStore() {
    if (!this.store.blacklist) {
      this.store.blacklist = new Array<BlacklistedCustomer>();
    }
  }
  initBlacklistCustomer(customer) {
    if (!customer.blacklistedInStores) {
      customer.blacklistedInStores = new Array<String>();
    }
  }

  validateForm() {
    let controls = this.newCustomerForm.controls;
    this.store.blacklist.forEach((customer) => {
      if (customer.phone == controls.newPhone.value)
        throw 'Teléfono ya ingresado';
      if (controls.newEmail.value && customer.email == controls.newEmail.value)
        throw 'Email ya ingresado';
    });

    if (this.newCustomerForm.valid) {
      this.newPhone = controls.newPhone.value;
      this.newEmail = controls.newEmail.value;
    } else if (!controls.newPhone.valid) throw 'Teléfono inválido';
    else if (!controls.newEmail.valid) throw 'Email inválido';
  }

  async addCustomer() {
    try {
      this.showLoader();
      this.initBlacklistStore();
      this.validateForm();
      await this.updateBlacklists();
      this.displaySuccessMsg();
    } catch (error) {
      this.displayErrorMsg(error);
    }
  }

  async updateBlacklists() {
    try {
      //update customers
      const customers = await this.userProvider.getCustomerByPhoneOrEmail(
        this.newPhone,
        this.newEmail
      );
      if (customers.length > 0) {
        var updatePromises = [];
        customers.forEach((customer) => {
          this.initBlacklistCustomer(customer);
          if (customer.blacklistedInStores.indexOf(this.store.id) === -1) {
            customer.blacklistedInStores.push(this.store.id);
            updatePromises.push(
              this.userProvider.updateCustomerBlacklist(customer)
            );
          }
        });
        await Promise.all(updatePromises);
      }

      //update store
      this.newCustomerForm.reset();
      let blacklist = Object.assign([], this.store.blacklist);
      blacklist.push({
        phone: this.newPhone,
        email: this.newEmail,
      });
      await this.storeProvider.updateBlacklist(blacklist);
      this.logProvider.addError({
        newStore: this.store,
        storeId: this.store.id,
        userMail: this.userProvider.getCurrentUser().email,
        timeStamp: new Date(),
        page: 'blackListModal 132',
        time: this.generalProvider
          .getCalculatedTime()
          .format('YYYY-MM-DD HH:mm'),
      });
    } catch (error) {
      throw error;
    }
  }

  openDeleteModal(phone: String, email: String) {
    Swal({
      type: 'info',
      title: 'Alerta',
      html:
        '¿Seguro que quieres quitar al cliente de la lista?' +
        '<br><br><div class="swalButtonContainer"><button id="btnAccept" type="button" role="button"" class="customSwalBtnRed">' +
        'Aceptar' +
        '</button>' +
        '<br><div class="swalButtonContainer"><button id="btnCancel" type="button" role="button"" class="customSwalBtnGreen">' +
        'Cancelar' +
        '</button>',
      showCancelButton: false,
      allowOutsideClick: false,
      showConfirmButton: false,
    });
    document.getElementById('btnAccept').addEventListener('click', () => {
      this.deleteCustomer(phone, email);
      Swal.close();
    });
    document.getElementById('btnCancel').addEventListener('click', () => {
      Swal.close();
    });
  }

  async deleteCustomer(phone: String, email: String) {
    try {
      this.showLoader();
      //update customers
      const customers = await this.userProvider.getCustomerByPhoneOrEmail(
        phone,
        email
      );
      if (customers.length > 0) {
        var updatePromises = [];
        customers.forEach((customer) => {
          this.initBlacklistCustomer(customer);
          if (customer.blacklistedInStores.indexOf(this.store.id) !== -1) {
            customer.blacklistedInStores = customer.blacklistedInStores.filter(
              (storeId) => {
                return storeId !== this.store.id;
              }
            );
            updatePromises.push(
              this.userProvider.updateCustomerBlacklist(customer)
            );
          }
        });
        await Promise.all(updatePromises);
      }

      //update store
      let blacklist = this.store.blacklist.filter((blacklistCustomer) => {
        return blacklistCustomer.phone !== phone;
      });
      await this.storeProvider.updateBlacklist(blacklist);
      this.logProvider.addError({
        newStore: this.store,
        storeId: this.store.id,
        userMail: this.userProvider.getCurrentUser().email,
        timeStamp: new Date(),
        page: 'blackListModal 188',
        time: this.generalProvider
          .getCalculatedTime()
          .format('YYYY-MM-DD HH:mm'),
      });
      this.hideLoader();
    } catch (error) {
      this.displayErrorMsg(error);
    }
  }

  displaySuccessMsg() {
    this.hideLoader();
    Swal({
      type: 'success',
      title: 'Cliente bloqueado exitosamente.',
      showConfirmButton: false,
      timer: 1200,
    });
  }

  displayErrorMsg(errorMsg: String) {
    this.hideLoader();
    Swal({
      type: 'info',
      title: 'Error',
      html:
        errorMsg +
        '<br><br><div class="swalButtonContainer"><button id="btnAcceptError" type="button" role="button"" class="customSwalBtnRed">' +
        'Aceptar' +
        '</button>',
      showCancelButton: false,
      showConfirmButton: false,
    });
    document.getElementById('btnAcceptError').addEventListener('click', () => {
      Swal.close();
    });
  }

  dismiss() {
    this.viewCtrl.dismiss();
  }
}
