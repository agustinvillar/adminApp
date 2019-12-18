import { Component } from '@angular/core';
import { ViewController, NavParams} from 'ionic-angular';
import { Store } from '../../models/store';
import { StoreProvider } from '../../providers/store/store';
import Swal from 'sweetalert2';
import { FormGroup, FormControl, Validators, FormBuilder } from '@angular/forms';
import { Events } from 'ionic-angular';
import { BlacklistedCustomer } from '../../models/blacklistedCustomer';

/*
 Generated class for the LoginPage page.

 See http://ionicframework.com/docs/v2/components/#navigation for more info on
 Ionic pages and navigation.
 */
@Component({
  selector: 'blacklist-modal',
  templateUrl: 'blacklistModal.html',
})
export class BlacklistModal {
  store: Store;
  newPhone: String;
  newEmail: String;
  newCustomerForm: FormGroup;

  constructor(public viewCtrl: ViewController, public navParams: NavParams, public storeProvider: StoreProvider,
    public formBuilder: FormBuilder, public events: Events) {
    this.store = this.storeProvider.getCurrent();
    events.subscribe('StoreUpdated', (store) => {
      this.store = store;
    });    

    this.newCustomerForm = formBuilder.group({
      newPhone: new FormControl(
        this.newPhone, 
        Validators.compose(
          [
            Validators.required, 
            Validators.minLength(7), 
            Validators.maxLength(9), 
            Validators.pattern('^[0-9]+$')
          ]
        )
      ),
      newEmail: new FormControl(
        this.newEmail, 
        Validators.pattern(/^(([^<>()\[\]\\.,;:\s@"]+(\.[^<>()\[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/)
      )
    });
  }

  initBlacklist() {
    if (!this.store.blacklist) { this.store.blacklist = new Array<BlacklistedCustomer>(); }      
  }

  validateForm() {    
    let controls = this.newCustomerForm.controls;
    this.store.blacklist.forEach(customer => {
      if (customer.phone == controls.newPhone.value)
        throw 'Teléfono ya ingresado';
      if (controls.newEmail.value && customer.email == controls.newEmail.value)
        throw 'Email ya ingresado';
    });

    if (this.newCustomerForm.valid) {
      this.newPhone = controls.newPhone.value;
      this.newEmail = controls.newEmail.value;
    }
    else if (!controls.newPhone.valid)
      throw 'Teléfono inválido';
    else if (!controls.newEmail.valid)
      throw 'Email inválido';
  }

  addCustomer() {
    try {
      this.initBlacklist();
      this.validateForm();
    } catch (error) {
      this.displayErrorMsg(error);
      return;
    }

    let blacklist = this.store.blacklist;
    blacklist.push({
      phone: this.newPhone,
      email: this.newEmail
    });

    this.storeProvider.updateBlacklist(blacklist).then(() => {
      Swal({
        type: 'success',
        title: 'Cliente bloqueado exitosamente.',
        showConfirmButton: false,
        timer: 1200
      });
      this.newCustomerForm.reset();
    }).catch(error => {
      this.displayErrorMsg(error);
    });
  }
  
  openDeleteModal(phone: String) {
    Swal({
      type: 'info',
      title: 'Alerta',
      html: '¿Seguro que quiere quitar al cliente de la lista?' +
      '<br><br><div class="swalButtonContainer"><button id="btnAccept" type="button" role="button"" class="customSwalBtnRed">' + 'Aceptar' + '</button>' +
      '<br><div class="swalButtonContainer"><button id="btnCancel" type="button" role="button"" class="customSwalBtnGreen">' + 'Cancelar' + '</button>',
      showCancelButton: false,
      showConfirmButton: false
    });
    document.getElementById("btnAccept").addEventListener("click", () => {
      this.deleteCustomer(phone);
      Swal.close();      
    });
    document.getElementById("btnCancel").addEventListener("click", () => {
      Swal.close();
    });
  }

  deleteCustomer(phone: String) {
    let blacklist = this.store.blacklist.filter(blacklistCustomer => {
      return blacklistCustomer.phone !== phone;
    });
    this.storeProvider.updateBlacklist(blacklist).catch(error => {
      this.displayErrorMsg(error);
    });
  }

  displayErrorMsg(errorMsg: String) {
    Swal({
      type: 'info',
      title: 'Error',
      html: errorMsg +
        '<br><br><div class="swalButtonContainer"><button id="btnAcceptError" type="button" role="button"" class="customSwalBtnRed">' + 'Aceptar' + '</button>',
      showCancelButton: false,
      showConfirmButton: false,
    });
    document.getElementById("btnAcceptError").addEventListener("click", () => {
      Swal.close();
    });
  } 

  dismiss() {
    this.viewCtrl.dismiss();
  }

  ionViewWillLeave() {
    this.events.unsubscribe("StoreUpdated");
  }
}
