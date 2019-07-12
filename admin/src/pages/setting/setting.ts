import { Validators, ValidatorFn, AbstractControl } from '@angular/forms';
import { FormBuilder, FormControl } from '@angular/forms';
import { Component } from '@angular/core';
import { NavController, ToastController, AlertController, ModalController } from 'ionic-angular';
import { StoreProvider } from "../../providers/store/store";
import { UserProvider } from "../../providers/user/user";
import { Geolocation } from '@ionic-native/geolocation';
import { Store } from "../../models/store";
import { Events } from 'ionic-angular';
import * as firebase from 'firebase';
import { FormGroup } from '@angular/forms';
import { PreviewRestoModalPage } from '../previewRestoModal/previewRestoModal';

declare var google: any;


/*
  Generated class for the LoginPage page.

  See http://ionicframework.com/docs/v2/components/#navigation for more info on
  Ionic pages and navigation.
*/
@Component({
  selector: 'page-setting',
  templateUrl: 'setting.html',
})
export class SettingPage {
  restaurant: Store;
  isSuper:boolean;
  notificationChange: boolean;
  settingsForm: FormGroup;

  constructor(public nav: NavController, public toastCtrl: ToastController,private geolocation: Geolocation,
              public storeProvider: StoreProvider, public userProvider: UserProvider,public events: Events,
              public formBuilder : FormBuilder, public alertCtrl : AlertController, public modalController: ModalController) {
    this.restaurant = storeProvider.getCurrent();
    this.isSuper =false;
    userProvider.authenticated.subscribe(user => {
      this.isSuper = user.isSuperUser;
    });
    if(!this.restaurant.allowNotifications){
      this.restaurant.allowNotifications = false;
    }
    this.notificationChange = this.restaurant.allowNotifications;
    this.settingsForm = formBuilder.group({
      city: new FormControl(this.restaurant.city, Validators.compose([Validators.required, this.cityValidator()])),
      open: new FormControl(this.restaurant.open, Validators.compose([Validators.required, this.timeValidator()])),
      closes: new FormControl(this.restaurant.closes, Validators.compose([Validators.required, this.timeValidator()])),
      name: new FormControl(this.restaurant.name, Validators.compose([Validators.required, this.emptyValidator()])),
      address: new FormControl(this.restaurant.address, Validators.compose([Validators.required, this.emptyValidator()])),
      payMethods: new FormControl(this.restaurant.payMethods, Validators.compose([Validators.required, this.emptyValidator()])),
      speciality: new FormControl(this.restaurant.speciality, Validators.compose([Validators.required, this.emptyValidator()])),
      description: new FormControl(this.restaurant.description, Validators.compose([Validators.required, this.emptyValidator()])),
      neighborhood: new FormControl(this.restaurant.neighborhood, Validators.compose([Validators.required, this.emptyValidator()])),
      acceptedCards: new FormControl(this.restaurant.acceptedCards, Validators.compose([Validators.required, this.emptyValidator()])),
      phone: new FormControl(this.restaurant.phone, Validators.compose([Validators.required,this.numberValidator()])),
      moodInPlace: new FormControl(this.restaurant.moodInPlace, Validators.compose([Validators.required, this.emptyValidator()])),
      costPerPerson: new FormControl(this.restaurant.costPerPerson, Validators.compose([Validators.required, this.numberValidator()])),
      openTableMargin: new FormControl(this.restaurant.openTableMargin, Validators.compose([Validators.required,this.numberValidator()])),
      cutlery: new FormControl(this.restaurant.cutlery),
      isResto: new FormControl(this.restaurant.isResto),
      isCeliac: new FormControl(this.restaurant.isCeliac),
      closedDay: new FormControl(this.restaurant.closedDay),
      isTakeAway: new FormControl(this.restaurant.isTakeAway),
      isDiabetic: new FormControl(this.restaurant.isDiabetic),
      open24Hours: new FormControl(this.restaurant.open24Hours),
      isHyperTense: new FormControl(this.restaurant.isHyperTense),
      publicInPlace: new FormControl(this.restaurant.publicInPlace),
      allowNotifications: new FormControl(this.restaurant.allowNotifications)
    });
    this.toogleCutlery();
  }
  cutleryPriceValidator(): ValidatorFn {
    let pattern: RegExp = /^[0-9]+$/;
    return (control: AbstractControl): { [key: string]: any } => {
      return pattern.test(control.value) && parseFloat(control.value) > 0 ? null : { 'invalid': 'Invalid input' };
    };
  }
  toogleCutlery() {
    let cutlery: boolean = this.settingsForm.controls.cutlery.value;
    if (cutlery) {
      this.settingsForm.removeControl('cutleryPrice');
      this.settingsForm.addControl('cutleryPrice', new FormControl(this.restaurant.culteryPrice, Validators.compose([Validators.required, this.numberValidator(), this.cutleryPriceValidator()])));
    }
    else {
      this.settingsForm.removeControl('cutleryPrice');
      this.settingsForm.addControl('cutleryPrice', new FormControl(this.restaurant.culteryPrice));
    }
  }
  onlyLetters(): ValidatorFn {
    //Validates input has letters
    let pattern: RegExp = /^[a-zA-Z]+$/
    return (control: AbstractControl): { [key: string]: any } => {
      return pattern.test(control.value) ? null : { 'invalid': 'Invalid input' };
    };
  }
  emptyValidator(): ValidatorFn {
    //Validates input has letters
    let pattern: RegExp = /[a-zA-Z]+/
    return (control: AbstractControl): { [key: string]: any } => {
      return pattern.test(control.value) ? null : { 'invalid': 'Invalid input' };
    };
  }
  cityValidator(): ValidatorFn {
    //Validates input has letters
    let pattern: RegExp = /^[a-zA-Z ]+$/
    return (control: AbstractControl): { [key: string]: any } => {
      let value: string = control.value ? control.value : "";
      return pattern.test(value.trim()) ? null : { 'city': 'Invalid city' };
    };
  }
  numberValidator(): ValidatorFn {
    //Validates input is only numbers
    let pattern: RegExp = /^[0-9]+$/;
    return (control: AbstractControl): { [key: string]: any } => {
      return pattern.test(control.value) ? null : { 'invalid': 'Invalid input' };
    };
  }
  timeValidator(){
    //Validates time format hh:mm
    let pattern: RegExp = /^(0[0-9]|1[0-9]|2[0-3]|[0-9]):[0-5][0-9]$/;
    return (control: AbstractControl): { [key: string]: any } => {
      return pattern.test(control.value) ? null : { 'invalid': 'Invalid input' };
    };
  }

  validateForm() {
    let controls = this.settingsForm.controls;
    if (this.settingsForm.valid) {
      this.restaurant.name = controls.name.value;
      this.restaurant.city = controls.city.value;
      this.restaurant.open = controls.open.value;
      this.restaurant.phone = controls.phone.value;
      this.restaurant.closes = controls.closes.value;
      this.restaurant.cutlery = controls.cutlery.value;
      this.restaurant.isResto = controls.isResto.value;
      this.restaurant.address = controls.address.value;
      this.restaurant.isCeliac = controls.isCeliac.value;
      this.restaurant.closedDay = controls.closedDay.value;
      this.restaurant.payMethods = controls.payMethods.value;
      this.restaurant.isTakeAway = controls.isTakeAway.value;
      this.restaurant.isDiabetic = controls.isDiabetic.value;
      this.restaurant.speciality = controls.speciality.value;
      this.restaurant.description = controls.description.value;
      this.restaurant.moodInPlace = controls.moodInPlace.value;
      this.restaurant.open24Hours = controls.open24Hours.value;
      this.restaurant.isHyperTense = controls.isHyperTense.value;
      this.restaurant.culteryPrice = controls.cutleryPrice.value;
      this.restaurant.neighborhood = controls.neighborhood.value;
      this.restaurant.acceptedCards = controls.acceptedCards.value;
      this.restaurant.publicInPlace = controls.publicInPlace.value;
      this.restaurant.costPerPerson = controls.costPerPerson.value;
      this.restaurant.openTableMargin = controls.openTableMargin.value;
      this.restaurant.allowNotifications = controls.allowNotifications.value;
    }
    else if (!controls.name.valid)
      throw 'Nombre no es válido';
    else if (!controls.address.valid)
      throw 'Dirección no es válida';
    else if (!controls.neighborhood.valid)
      throw 'Barrio no es válido';
    else if (!controls.city.valid)
      throw 'Ciudad no es válida';
    else if (!controls.phone.valid)
      throw 'Telefono no es válido';
    else if (!controls.speciality.valid)
      throw 'Especialidades no son válidas';
    else if (!controls.costPerPerson.valid)
      throw 'Precio por persona no es válido';
    else if (!controls.description.valid)
      throw 'Descripción no es válida';
    else if (!controls.open.valid)
      throw 'Hora de apertura no es válida';
    else if (!controls.closes.valid)
      throw 'Hora de cierre no es válida';
    else if (!controls.culteryPrice.valid)
      throw 'Precio de cubiertos no es válido';
    else if (!controls.payMethods.valid)
      throw 'Metodos de pago no son válidos';
    else if (!controls.acceptedCards.valid)
      throw 'Tarjetas Aceptadas no son válidas';
    else if (!controls.publicInPlace.valid)
      throw 'Publico Objetivo no es válido';
    else if (!controls.moodInPlace.valid)
      throw 'Ambiente no es válido';
    else if (!controls.openTableMargin.valid)
      throw 'Margen de Apertura de Mesa no es válida';
  }

  showResult(result) {
    this.restaurant.lat = result.geometry.location.lat();
    this.restaurant.long = result.geometry.location.lng();
}

  // save form
  save() {

    try {
      this.validateForm();
    } catch (error) {
      let alert = this.alertCtrl.create({
        message: error,
        buttons: ['OK']
      });
      return alert.present();
    }

    let geocoder = new google.maps.Geocoder();
    let dirToQuery = this.restaurant.address + ',' + this.restaurant.city;
    if (geocoder) {
      geocoder.geocode({ 'address': dirToQuery }, (result, status) => {
        if(status == "OK"){
          this.restaurant.lat = result[0].geometry.location.lat();
          this.restaurant.long = result[0].geometry.location.lng();
        }

        this.storeProvider.update(this.restaurant);
        if (this.notificationChange != this.restaurant.allowNotifications) {
          this.events.publish('notiAllowChange');
        }
        let toast = this.toastCtrl.create({
          message: 'Cambios Guardados!',
          duration: 3000,
          position: 'middle'
        });
        toast.present();
      });
    }
  }

  // choose file for upload
  chooseFile() {
    document.getElementById('file').click();
  }
  chooseLogo() {
    document.getElementById('logoFile').click();
  }

  rest(prop: string) {
    return this.settingsForm.get(prop).value;
  }

  // upload thumb for category
  upload() {
    // Create a root reference
    let storageRef = firebase.storage().ref();
    //Validates extension
    let file: File = (<HTMLInputElement>document.getElementById('file')).files[0];
    let supported: string[] = ['image/jpeg', 'image/jpg', 'image/png'];
    if (!supported.some(t => t == file.type.trim().toLowerCase())) {
      let alert = this.alertCtrl.create({
        message: 'La imagen sólo puede ser del tipo JPEG, JPG o PNG',
        buttons: ['OK']
      });
      return alert.present();
    }

    // This currently only grabs category 0, TODO refactor it to grab them all
    for (let selectedFile of [(<HTMLInputElement>document.getElementById('file')).files[0]]) {
      let path = `/images/${selectedFile.name}`;
      let iRef = storageRef.child(path);
      iRef.put(selectedFile).then((snapshot) => {
        this.restaurant.photo = snapshot.downloadURL;
      });
    }
  }
   // upload thumb for category
   uploadLogo() {
     console.log('entro al upload logo');
     
    // Create a root reference
    let storageRef = firebase.storage().ref();
    //Validates extension
    let file: File = (<HTMLInputElement>document.getElementById('logoFile')).files[0];
    let supported: string[] = ['image/jpeg', 'image/jpg', 'image/png'];
    if (!supported.some(t => t == file.type.trim().toLowerCase())) {
      let alert = this.alertCtrl.create({
        message: 'La imagen sólo puede ser del tipo JPEG, JPG o PNG',
        buttons: ['OK']
      });
      return alert.present();
    }

    // This currently only grabs category 0, TODO refactor it to grab them all
    for (let selectedFile of [(<HTMLInputElement>document.getElementById('logoFile')).files[0]]) {
      let path = `/images/${selectedFile.name}`;
      let iRef = storageRef.child(path);
      iRef.put(selectedFile).then((snapshot) => {
        this.restaurant.logoImage = snapshot.downloadURL;
      });
    }
  }

  setMax(number){
    if(number){
    this.restaurant.openTableMargin = parseInt(number);
    if(this.restaurant.openTableMargin > 120){
      this.restaurant.openTableMargin = 120;
      }
    }
  }
  preview() {
    let resto = this.restaurant;
    let controls = this.settingsForm.controls;
    resto.isTakeAway = controls.isTakeAway.value;
    resto.open24Hours = controls.open24Hours.value;
    resto.speciality = controls.speciality.value;
    resto.name = controls.name.value;
    resto.address = controls.address.value;
    resto.city = controls.city.value;
    const modal = this.modalController.create(PreviewRestoModalPage, { "resto": resto });
    return modal.present();
  }

}
