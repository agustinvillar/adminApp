import { Component } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';

import { ManualOrder } from '../../app/enums';
import Swal from 'sweetalert2';

@Component({
  selector: 'page-manualorder',
  templateUrl: 'manualOrder.html',
})
export class ManualOrderPage {
  segments = ManualOrder;
  currentSegment: ManualOrder = ManualOrder.TAKE_AWAY;
  manualForm: FormGroup;

  userAddress: string;
  userPhone: string;

  constructor (public formBuilder: FormBuilder) {
    this.manualForm = formBuilder.group({
      userAddress: new FormControl(this.userAddress, Validators.compose([Validators.pattern('^[a-zA-Z ]*$')])),
      userPhone: new FormControl(this.userPhone, Validators.compose([Validators.minLength(7), Validators.maxLength(9), Validators.pattern('^[0-9]+$')]))
    })
  }

  filterManualOrders($event) {

  }

  add() {

  }

  validateForm() {
    let controls = this.manualForm.controls;
    if (!this.manualForm.valid) {
      if (!controls.userPhone.valid)
        throw 'Teléfono no válido';
      else if (!controls.userAddress.valid)
        throw 'Dirección no válida';
    }

    if (!controls.userPhone.value && !controls.userAddress.value)
      throw 'Ingrese un teléfono o dirección'

    this.userPhone = controls.userPhone.value;
    this.userAddress = controls.userAddress.value;
  }

  find() {
    try {
      this.validateForm();
    }
    catch (error) {
      this.errorSwal(error);
      return;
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