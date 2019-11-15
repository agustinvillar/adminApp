import { Component } from '@angular/core';
import { IonicPage, NavController, NavParams, ViewController, ToastController } from 'ionic-angular';
import { FormGroup, FormBuilder, FormControl, Validators } from '@angular/forms';
import { StoreProvider } from '../../providers/store/store';
import { RestoCloseReasons } from '../../models/restoCloseReasons';
import moment from 'moment';
import { Store } from '../../models/store';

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
export class ModalreasonsPage {
  reasonsForm: FormGroup;
  reasons: RestoCloseReasons;
  closeReasons: string;
  reasonDescription: string;
  store: Store

  constructor(public navCtrl: NavController, public navParams: NavParams, public formBuilder: FormBuilder, public viewCtrl: ViewController,
    public storeProvider: StoreProvider, public toastCtrl: ToastController) {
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

  dismissModal(){
    this.viewCtrl.dismiss();
  }

  saveReasons(){
    this.validateForm();
    this.store = this.storeProvider.getCurrent();
    this.reasons = {'date': moment(moment.now()).format('YYYY-MM-DD'), 'description': this.reasonDescription, 'hour': moment(moment.now()).format('hh:mm:s a'), 'id' : '', 'reason': this.closeReasons, 'storeId': '', 'storeName': ''}
    this.storeProvider.addStoreClose(this.reasons);
    this.store.availability = false;
    this.storeProvider.update(this.store);
    this.viewCtrl.dismiss();
    let toast = this.toastCtrl.create({
      message: 'Cambios Guardados!',
      duration: 3000,
      position: 'middle'
    });
    toast.present();
  }

}
