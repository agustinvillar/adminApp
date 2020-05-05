import { Component } from '@angular/core';
import {  NavParams, ViewController, Events } from 'ionic-angular';
import { FormGroup, FormBuilder, FormControl, Validators } from '@angular/forms';
import { StoreProvider } from '../../providers/store/store';
import { RestoCloseReasons } from '../../models/restoCloseReasons';
import moment from 'moment';
import { Store } from '../../models/store';
import Swal from 'sweetalert2'
import { ModalPage } from '../abstracts/modal';
import { PageTypeInterface } from '../interfaces/pageType';
import * as Enums from '../../app/enums';

/**
 * Generated class for the ModalreasonsPage page.
 *
 * See https://ionicframework.com/docs/components/#navigation for more info on
 * Ionic pages and navigation.
 */

@Component({
  selector: 'page-modalreasons',
  templateUrl: 'modalreasons.html',
})
export class ModalreasonsPage extends ModalPage implements PageTypeInterface{
  reasonsForm: FormGroup;
  reasons: RestoCloseReasons;
  closeReasons: string;
  reasonDescription: string;
  store: Store
  source:string;

  constructor(public navParams: NavParams, public formBuilder: FormBuilder, public viewCtrl: ViewController,
    public storeProvider: StoreProvider, public events:Events) {
      super(viewCtrl, events)
    this.source = this.navParams.get("source");
    this.reasonsForm = formBuilder.group({
      closeReasons: new FormControl('', Validators.compose([Validators.required])),
      reasonDescription: new FormControl('', Validators.compose([Validators.required]))
    })
  }

  validateForm(){
    let controls = this.reasonsForm.controls;
    if(this.reasonsForm.valid){
      this.closeReasons = controls.closeReasons.value;
      this.reasonDescription = controls.reasonDescription.value;
    }
    else if(!controls.closeReasons.valid)
      throw 'Ingrese un motivo';
    else if(!controls.reasonDescription.valid)
      throw 'Ingrese una descripcion del motivo';
  }

  dismissModal(reasons){
    this.viewCtrl.dismiss(reasons);
  }

  saveReasons(){
    try{
      this.validateForm();
    }
    catch(error){
      Swal({
        type: 'error',
        title: 'Error',
        html: error +
          '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsAccept" type="button" role="button"" class="customSwalBtnRed">' + 'Aceptar' + '</button>',
        showCancelButton: false,
        showConfirmButton: false,
      });
      let btn3 = document.getElementById("btnGiveOptionsAccept");
      btn3.addEventListener("click", (e: Event) => {
        Swal.close();
      });
      return;
    }
    this.store = this.storeProvider.getCurrent();
    this.reasons = {'date': moment(moment.now()).format('YYYY-MM-DD'), 'description': this.reasonDescription, 'hour': moment(moment.now()).format('hh:mm:s a'), 'id' : '', 'reason': this.closeReasons, 'storeId': '', 'storeName': ''}
    this.storeProvider.addStoreClose(this.reasons);
    this.dismissModal(this.reasons);
  }
  getType() {
    return Enums.PageType.Modal
  }
}
