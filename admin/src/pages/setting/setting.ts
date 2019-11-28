import { SettingProvider } from '../../providers/setting/setting';
import { HttpClient } from '@angular/common/http';
import { mercadoPago } from './../../app/app.module';
import { Validators, ValidatorFn, AbstractControl } from '@angular/forms';
import { FormBuilder, FormControl } from '@angular/forms';
import { Component } from '@angular/core';
import { NavController, ToastController, ModalController, LoadingController, MenuController } from 'ionic-angular';
import { StoreProvider } from "../../providers/store/store";
import { UserProvider } from "../../providers/user/user";
import { BookingProvider } from '../../providers/booking/booking';
import { CommonCodeProvider } from '../../providers/common-code/common-code';
import { Store } from "../../models/store";
import { Events } from 'ionic-angular';
import { PreviewRestoModalPage } from "../previewRestoModal/previewRestoModal";
import Swal from 'sweetalert2';
import { FormGroup } from '@angular/forms';
import { Geolocation } from '@ionic-native/geolocation';
import moment from 'moment';
import { BillingAutorization } from '../../providers/setting/setting';
import * as firebase from 'firebase';
import { GeneralProvider } from '../../providers/API/general/general';
import { LogProvider } from '../../providers/log/log';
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
  jsonData: any;
  stay: number = 15;
  restaurant: Store;
  prevResto: Store;
  isSuper: boolean;
  billingAutorization: BillingAutorization;

  notificationChange: boolean;
  settingsForm: FormGroup;
  currentClosedDays: string[];
  formerClosedDaysArray: number[];
  closedDaysArray: number[];
  pinMenu: boolean;

  constructor(public nav: NavController, public toastCtrl: ToastController,
    public storeProvider: StoreProvider, public userProvider: UserProvider, public events: Events,
    public formBuilder: FormBuilder, public modalController: ModalController, public http: HttpClient,
    public settingProvider: SettingProvider, public bookingProvider: BookingProvider,
    public commonCodeProvider: CommonCodeProvider, public loadingCtrl: LoadingController
    , private generalProvider: GeneralProvider, public menu: MenuController, public logProvider: LogProvider) {
    this.pinMenu = this.userProvider.getPinUnPin();
    this.events.subscribe("pinUnPin", value => {
      this.pinMenu = value;
    });
    events.subscribe('restostatus', (restostatus) => {
      if (restostatus == false) {
        this.userProvider.logout();
        Swal({
          type: 'info',
          title: 'Problema con Base de Datos',
          html: 'Error al conectarse con la base de datos. Intente mas tarde.' +
            '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsAccept" type="button" role="button"" class="customSwalBtnRed">' + 'Aceptar' + '</button>',
          showCancelButton: false,
          showConfirmButton: false,
        });
        let btn3 = document.getElementById("btnGiveOptionsAccept");
        btn3.addEventListener("click", (e: Event) => {
          Swal.close();
        });
      }
    });
    this.restaurant = storeProvider.getCurrent();
    if (this.restaurant.allowPrinting == false) {
      this.restaurant.printHostNumber = 0;
    }
    this.prevResto = Object.assign({}, this.restaurant);
    this.isSuper = false;
    this.currentClosedDays = this.restaurant.closedDay;
    if (this.restaurant.stay == null) {
      this.restaurant.stay = 15;
      this.storeProvider.update(this.restaurant);
    }
    this.checkClosedDaysAndGeneratArray();
    this.formerClosedDaysArray = this.closedDaysArray;
    userProvider.authenticated.subscribe(user => {
      this.isSuper = user.isSuperUser;
    });
    if (!this.restaurant.allowNotifications) {
      this.restaurant.allowNotifications = false;
    }
    this.notificationChange = this.restaurant.allowNotifications;
    this.settingsForm = formBuilder.group({
      city: new FormControl(this.restaurant.city, Validators.compose([Validators.required, this.cityValidator()])),
      open: new FormControl(this.restaurant.open, Validators.compose([this.timeValidator()])),
      closes: new FormControl(this.restaurant.closes, Validators.compose([this.timeValidator()])),
      name: new FormControl(this.restaurant.name, Validators.compose([Validators.required, this.emptyValidator()])),
      address: new FormControl(this.restaurant.address, Validators.compose([Validators.required, this.emptyValidator()])),
      payMethods: new FormControl(this.restaurant.payMethods, Validators.compose([Validators.required, this.emptyValidator()])),
      speciality: new FormControl(this.restaurant.speciality, Validators.compose([Validators.required, this.emptyValidator()])),
      description: new FormControl(this.restaurant.description, Validators.compose([Validators.required, this.emptyValidator()])),
      neighborhood: new FormControl(this.restaurant.neighborhood, Validators.compose([Validators.required, this.emptyValidator()])),
      acceptedCards: new FormControl(this.restaurant.acceptedCards, Validators.compose([Validators.required, this.emptyValidator()])),
      phone: new FormControl(this.restaurant.phone, Validators.compose([Validators.required, this.numberValidator()])),
      moodInPlace: new FormControl(this.restaurant.moodInPlace, Validators.compose([Validators.required, this.emptyValidator()])),
      costPerPerson: new FormControl(this.restaurant.costPerPerson, Validators.compose([Validators.required, this.numberValidator()])),
      openTableMargin: new FormControl(this.restaurant.openTableMargin, Validators.compose([Validators.required, this.numberValidator()])),
      bookingQty: new FormControl(this.restaurant.bookingQty, Validators.compose([this.numberValidator()])),
      takeAwayMargin: new FormControl(this.restaurant.takeAwayMargin, Validators.compose([Validators.required])),
      cutlery: new FormControl(this.restaurant.cutlery),
      secondShift: new FormControl(this.restaurant.secondShift),
      softIntegration: new FormControl(this.restaurant.softIntegration),
      isResto: new FormControl(this.restaurant.isResto),
      isCeliac: new FormControl(this.restaurant.isCeliac),
      closedDay: new FormControl(this.restaurant.closedDay),
      isTakeAway: new FormControl(this.restaurant.isTakeAway),
      services: new FormControl(this.restaurant.services),
      secondOpen: new FormControl(this.restaurant.secondOpen),
      secondCloses: new FormControl(this.restaurant.secondCloses),
      isDiabetic: new FormControl(this.restaurant.isDiabetic),
      open24Hours: new FormControl(this.restaurant.open24Hours),
      isHyperTense: new FormControl(this.restaurant.isHyperTense),
      publicInPlace: new FormControl(this.restaurant.publicInPlace, Validators.compose([Validators.required])),
      allowNotifications: new FormControl(this.restaurant.allowNotifications),
      disableBookings: new FormControl(this.restaurant.disableBookings),
      allowPrinting: new FormControl(this.restaurant.allowPrinting),
      printHostNumber: new FormControl(this.restaurant.printHostNumber, Validators.compose([Validators.pattern("^[0-9]*$")])),
    });
    this.toggleCutlery();
    this.toggleSecondTime();
    this.toggleTime();
    this.initAcceptedCards();
    this.billingAutorization = BillingAutorization.CHECKING;
    this.settingProvider.restoGavePermissions(this.restaurant.name).then(res => {
      this.billingAutorization = res;
    });
  }
  toggleSecondTime() {
    let secondShift = this.settingsForm.controls.secondShift.value;
    if (secondShift) {
      this.settingsForm.removeControl('secondOpen');
      this.settingsForm.removeControl('secondCloses');
      this.settingsForm.addControl('secondOpen', new FormControl(this.restaurant.secondOpen, Validators.compose([Validators.required, this.timeValidator()])));
      this.settingsForm.addControl('secondCloses', new FormControl(this.restaurant.secondCloses, Validators.compose([Validators.required, this.timeValidator()])));
    } else {
      this.settingsForm.removeControl('secondOpen');
      this.settingsForm.removeControl('secondCloses');
      this.settingsForm.addControl('secondOpen', new FormControl(this.restaurant.secondOpen));
      this.settingsForm.addControl('secondCloses', new FormControl(this.restaurant.secondCloses));
    }
  }
  toggleTime() {
    let opens24 = this.settingsForm.controls.open24Hours.value;
    if (!opens24) {
      this.settingsForm.removeControl('open');
      this.settingsForm.removeControl('closes');
      this.settingsForm.addControl('open', new FormControl(this.restaurant.open, Validators.compose([Validators.required, this.timeValidator()])));
      this.settingsForm.addControl('closes', new FormControl(this.restaurant.closes, Validators.compose([Validators.required, this.timeValidator()])));
    } else {
      this.settingsForm.removeControl('open');
      this.settingsForm.removeControl('closes');
      this.settingsForm.addControl('open', new FormControl(this.restaurant.open));
      this.settingsForm.addControl('closes', new FormControl(this.restaurant.closes));
    }
  }
  initAcceptedCards() {
    let hasCards: string = this.settingsForm.controls.payMethods.value;
    if (hasCards && (hasCards.includes('Crédito') || hasCards.includes('Débito'))) {
      this.settingsForm.removeControl('acceptedCards');
      this.settingsForm.addControl('acceptedCards', new FormControl(this.restaurant.acceptedCards, Validators.compose([Validators.required, this.emptyValidator()])));
    } else {
      this.settingsForm.removeControl('acceptedCards');
      this.settingsForm.addControl('acceptedCards', new FormControl(this.restaurant.acceptedCards, Validators.compose([this.emptyCards()])));
    }
  }
  cutleryPriceValidator(): ValidatorFn {
    let pattern: RegExp = /^[0-9]+$/;
    return (control: AbstractControl): { [key: string]: any } => {
      return pattern.test(control.value) && parseFloat(control.value) > 0 ? null : { 'invalid': 'Invalid input' };
    };
  }
  toggleCutlery() {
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
  emptyCards() {
    //Validates input has letters
    let pattern: RegExp = /^$/
    return (control: AbstractControl): { [key: string]: any } => {
      return pattern.test(control.value) ? null : { 'invalid': 'Invalid input' };
    };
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
  timeValidator() {
    //Validates time format hh:mm
    // if(this.restaurant.open || this.restaurant.closes){
    let pattern: RegExp = /^(0[0-9]|1[0-9]|2[0-3]|[0-9]):[0-5][0-9]$/;
    return (control: AbstractControl): { [key: string]: any } => {
      return pattern.test(control.value) ? null : { 'invalid': 'Invalid input' };
    };
    // }
  }

  validateForm() {
    let controls = this.settingsForm.controls;
    let timeOptions = (controls.open.value != "" && controls.closes.value != "") || controls.open24Hours.value;
    if (this.settingsForm.valid && timeOptions) {
      this.restaurant.name = controls.name.value;
      this.restaurant.city = controls.city.value;
      this.restaurant.open = controls.open.value;
      this.restaurant.phone = controls.phone.value;
      this.restaurant.closes = controls.closes.value;
      this.restaurant.cutlery = controls.cutlery.value;
      this.restaurant.softIntegration = controls.softIntegration.value;
      this.restaurant.isResto = controls.isResto.value;
      this.restaurant.address = controls.address.value;
      this.restaurant.isCeliac = controls.isCeliac.value;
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
      this.restaurant.takeAwayMargin = controls.takeAwayMargin.value;
      this.restaurant.allowNotifications = controls.allowNotifications.value;
      this.restaurant.disableBookings = controls.disableBookings.value;
      this.restaurant.allowPrinting = controls.allowPrinting.value;
      this.restaurant.services = controls.services.value;
      this.restaurant.secondShift = controls.secondShift.value;
      this.restaurant.secondOpen = controls.secondOpen.value;
      this.restaurant.secondCloses = controls.secondCloses.value;
      this.restaurant.printHostNumber = controls.printHostNumber.value;
      this.restaurant.bookingQty = controls.bookingQty.value;

      if (!controls.closedDay.value)
        this.restaurant.closedDay = [];
      else
        this.restaurant.closedDay = controls.closedDay.value;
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
    else if (!controls.bookingQty.valid)
      throw 'Cupo de reservas no es válido';
    else if (!controls.description.valid)
      throw 'Descripción no es válida';
    else if (!controls.open.valid)
      throw 'Hora de apertura no es válida';
    else if (!controls.closes.valid)
      throw 'Hora de cierre no es válida';
    else if (!controls.cutleryPrice.valid)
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
    else if (!controls.services.valid)
      throw 'Servicios no son válidos';
    else if (!controls.secondShift.valid)
      throw 'Segundo horario no es válido';
    else if (!controls.secondOpen.valid)
      throw 'Ingrese un horario de segunda apertura de válida';
    else if (!controls.secondCloses.valid)
      throw 'Ingrese un horario de segundo cierre válido';
    else if (!controls.takeAwayMargin.valid)
      throw 'Ingrese un margen de tiempo para el Take Away.';
    else if (!controls.printHostNumber.valid)
      throw 'Ingrese un numero de impresion correcto';
  }
  preview() {
    let resto = this.restaurant;
    let controls = this.settingsForm.controls;
    resto.isTakeAway = controls.isTakeAway.value;
    resto.disableBookings = controls.disableBookings.value;
    resto.open24Hours = controls.open24Hours.value;
    resto.speciality = controls.speciality.value;
    resto.name = controls.name.value;
    resto.address = controls.address.value;
    resto.city = controls.city.value;
    const modal = this.modalController.create(PreviewRestoModalPage, { "resto": resto });
    return modal.present();
  }


  showResult(result) {
    this.restaurant.lat = result.geometry.location.lat();
    this.restaurant.long = result.geometry.location.lng();
  }

  generateNewClosedDays() {
    let today = moment(moment(), 'YYYY-MM-DD HH:mm');
    let daysLength = today.daysInMonth();
    let currentYear = today.year();
    let currentMonth = today.month() + 1;
    let nextMonth = currentMonth + 1;
    let firstDayNextmonth = moment(currentYear + "-" + nextMonth + "-" + 1);
    let daysLengthNextMonth = firstDayNextmonth.daysInMonth();
    this.createDaysAndAddToDateMulti(daysLength, currentYear, currentMonth);
    this.createDaysAndAddToDateMulti(daysLengthNextMonth, currentYear, nextMonth);
    this.formerClosedDaysArray = this.closedDaysArray;
  }

  createDaysAndAddToDateMulti(daysLength, currentYear, currentMonth) {
    let currentDay;
    let toDelete = this.formerClosedDaysArray.filter(o => this.closedDaysArray.indexOf(o) < 0);
    let toAdd = this.closedDaysArray.filter(o => this.formerClosedDaysArray.indexOf(o) < 0);
    if (!this.restaurant.closedDays) {
      this.restaurant.closedDays = [];
    }
    for (var i = 0; i <= daysLength; i++) {
      currentDay = moment(currentYear + "-" + currentMonth + "-" + i);
      for (let addDay of toAdd) {
        if (currentDay.weekday() == addDay) {
          this.restaurant.closedDays.push({
            day: currentDay.format('YYYY-MM-DD'),
            generated: true,
          })
        }
      }
      for (let deleteDay of toDelete) {
        if (currentDay.weekday() == deleteDay) {
          this.restaurant.closedDays = this.restaurant.closedDays.filter(e => moment(e.day).format("YYYY-MM-DD") != moment(currentDay).format("YYYY-MM-DD") || !e.generated);
        }
      }
    }
  }
  checkClosedDaysAndGeneratArray() {
    this.closedDaysArray = [];
    if (this.restaurant.closedDay) {
      for (let day of this.restaurant.closedDay) {
        switch (day) {
          case "Lunes": {
            this.closedDaysArray.push(1);
            break;
          }
          case "Martes": {
            this.closedDaysArray.push(2);
            break;
          }
          case "Miercoles": {
            this.closedDaysArray.push(3);
            break;
          }
          case "Jueves": {
            this.closedDaysArray.push(4);
            break;
          }
          case "Viernes": {
            this.closedDaysArray.push(5);
            break;
          }
          case "Sabado": {
            this.closedDaysArray.push(6);
            break;
          }
          case "Domingo": {
            this.closedDaysArray.push(0);
            break;
          }
        }
      }
    }
  }
  save() {
    try {
      this.validateForm();
    } catch (error) {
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
    if (this.currentClosedDays != this.restaurant.closedDay) {
      this.checkClosedDaysAndGeneratArray();
      this.generateNewClosedDays();
    }
    try {
      let geocoder = new google.maps.Geocoder();
      let dirToQuery = this.restaurant.address + ',' + this.restaurant.city;
      if (geocoder) {
        geocoder.geocode({ 'address': dirToQuery }, (result, status) => {
          if (status == "OK") {
            this.restaurant.lat = result[0].geometry.location.lat();
            this.restaurant.long = result[0].geometry.location.lng();
          }
        });
      }
    } catch (error) {
      this.generalProvider.getServerIncremental().then(time =>{
        this.logProvider.addError({
          error: error,
          date: time,
          userId:this.userProvider.getCurrentUser().id,
          page:"SettingPage",
          function:"save L461",
          module:"adminApp"
        }).then(a =>{
          this.generalProvider.logErrors().then(res =>{
            if(res){
              return true;
            }
            else{
              return false;
            }
          });
          this.generalProvider.sendErrorViaEmail().then(res =>{
            if(res){
              return true;
            }
            else{
              return false;
            }
          });
        });
      });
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
    if (this.restaurant.closedDay && this.restaurant.closedDay.length != 7) {
      if (this.validateDates()) {
        let impactCalendar = this.bookingProvider.checkChangedCalendar(this.prevResto, this.restaurant);
        let impactTimeTable = this.bookingProvider.checkChangedIntervals(this.prevResto, this.restaurant);
        if (impactCalendar || impactTimeTable) {
          Swal({
            type: 'info',
            title: 'Atencion!',
            html: 'Ha cambiado campos que impactan las reservas, de proseguir puede que se cancelen reservas si las mismas ya no quedan comprendidas en los nuevos cambios ' +
              '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsCancel" type="button" role="button"" class="customSwalBtnRed roundedButton">' + 'Cancelar' + '</button>' +
              '<button id="btnGiveOptionsOk" type="button" role="button" class="customSwalBtnGreen roundedButton">' + 'Seguir con los cambios' + '</button><br></div>',
            showCancelButton: false,
            showConfirmButton: false,
          });
          let btn = document.getElementById("btnGiveOptionsOk");
          btn.addEventListener("click", (e: Event) => {
            Swal.close();
            if (this.notificationChange != this.restaurant.allowNotifications) {
              this.events.publish('notiAllowChange');
            }
            if (this.settingsForm.valid) {
              let loading = this.loadingCtrl.create({
                content: 'Actualizando reservas por favor no cierre esta ventana o el proceso se interrumpira ...'
              });
              loading.present();
              let res: any = this.bookingProvider.calculateIntervals(this.restaurant);
              if (typeof res != "string") {
                this.restaurant.intervalsArray = res;
                this.storeProvider.update(this.restaurant).then(res => {
                  this.prevResto = Object.assign({}, this.restaurant);
                  this.storeProvider.checkIfBookingsAreStillValid(this.restaurant).then(finished => {
                    loading.dismiss();
                    this.storeProvider.setStoreEditing(this.restaurant.id, false);
                    Swal({
                      title: 'Cambios Guardados!',
                      type: 'success',
                      timer: 2000,
                      showCloseButton: false,
                      showCancelButton: false,
                      showConfirmButton: false,
                    });
                  })
                })
              } else {
                loading.dismiss();
                this.storeProvider.setStoreEditing(this.restaurant.id, false);
                Swal({
                  type: 'error',
                  title: 'Error',
                  html: res +
                    '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsAccept" type="button" role="button"" class="customSwalBtnRed">' + 'Aceptar' + '</button>',
                  showCancelButton: false,
                  showConfirmButton: false,
                });
                let btn3 = document.getElementById("btnGiveOptionsAccept");
                btn3.addEventListener("click", (e: Event) => {
                  Swal.close();
                });
              }
            }
          });
          let btn2 = document.getElementById("btnGiveOptionsCancel");
          btn2.addEventListener("click", (e: Event) => {
            Swal.close();
          });
        } else {
          if (this.notificationChange != this.restaurant.allowNotifications) {
            this.events.publish('notiAllowChange');
          }
          if (this.settingsForm.valid) {
            let loading = this.loadingCtrl.create({
              content: 'Actualizando restaurante por favor no cierre esta ventana ...'
            });
            loading.present();
            this.storeProvider.update(this.restaurant);
            this.prevResto = Object.assign({}, this.restaurant);
            loading.dismiss();
            Swal({
              title: 'Cambios Guardados!',
              type: 'success',
              timer: 2000,
              showCloseButton: false,
              showCancelButton: false,
              showConfirmButton: false,
            })
            this.storeProvider.setStoreEditing(this.restaurant.id, false);
          }
        }
      } else {
        Swal({
          type: 'error',
          title: 'Error',
          html: 'Los intervalos de horarios ingresados no son válidos' +
            '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsAccept" type="button" role="button"" class="customSwalBtnRed">' + 'Aceptar' + '</button>',
          showCancelButton: false,
          showConfirmButton: false,
        });
        let btn3 = document.getElementById("btnGiveOptionsAccept");
        btn3.addEventListener("click", (e: Event) => {
          Swal.close();
        });
      }
    } else if (this.restaurant.closedDay) {
      Swal({
        type: 'error',
        title: 'Error',
        html: 'No se pueden seleccionar todos los días como cerrados' +
          '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsAccept" type="button" role="button"" class="customSwalBtnRed">' + 'Aceptar' + '</button>',
        showCancelButton: false,
        showConfirmButton: false,
      });
      let btn3 = document.getElementById("btnGiveOptionsAccept");
      btn3.addEventListener("click", (e: Event) => {
        Swal.close();
      });
    }

  }
  checkDays() {
    if (this.settingsForm.controls.closedDay.value.length == 7) {
      Swal({
        title: '<strong>Error en dias de cierre</strong>',
        type: 'error',
        html: 'No se pueden seleccionar todos los dias de la semana!. Por favor modifique los parametros' +
          '<br><br><div class="swalButtonContainer"><button id="btnAccept" type="button" role="button"" class="customSwalBtnRed">' + 'Aceptar' + '</button>',
        showCancelButton: false,
        showConfirmButton: false,
      });
      let btn = document.getElementById("btnAccept");
      btn.addEventListener("click", (e: Event) => {
        Swal.close();
      });
    }
  }

  validateDates() {
    if (!this.restaurant.open24Hours) {
      if (this.restaurant.secondShift) {
        let firstOpen = this.restaurant.open;
        let firstCloses = this.restaurant.closes;
        let secondOpen = this.restaurant.secondOpen;
        let secondCloses = this.restaurant.secondCloses;
        if (firstCloses < firstOpen) {
          return secondOpen < secondCloses && secondCloses < firstOpen && secondOpen > firstCloses;
        } else if (secondOpen < firstOpen) {
          this.restaurant.secondOpen = this.restaurant.open;
          this.restaurant.secondCloses = this.restaurant.closes;
          this.restaurant.open = secondOpen;
          this.restaurant.closes = secondCloses;
          return firstOpen < firstCloses && secondOpen < secondCloses && secondCloses < firstOpen;
        } else if (secondOpen < firstCloses) {
          return secondOpen < secondCloses && firstOpen < firstCloses && secondCloses < firstOpen
        } else if (secondCloses < secondOpen) {
          return firstOpen < firstCloses && secondCloses < firstOpen && firstCloses < secondOpen;
        } else {
          return firstOpen < firstCloses && secondOpen > firstCloses && secondCloses > secondOpen;
        }
      }
      return true;
    } return true;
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
  uploadLogo() {

    // Create a root reference
    let storageRef = firebase.storage().ref();
    //Validates extension
    let file: File = (<HTMLInputElement>document.getElementById('logoFile')).files[0];
    let supported: string[] = ['image/jpeg', 'image/jpg', 'image/png'];
    if (!supported.some(t => t == file.type.trim().toLowerCase())) {
      Swal({
        type: 'error',
        title: 'Error',
        html: 'La imagen sólo puede ser del tipo JPEG, JPG o PNG' +
          '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsAccept" type="button" role="button"" class="customSwalBtnRed">' + 'Aceptar' + '</button>',
        showCancelButton: false,
        showConfirmButton: false,
      });
      let btn3 = document.getElementById("btnGiveOptionsAccept");
      btn3.addEventListener("click", (e: Event) => {
        Swal.close();
      });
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


  // upload thumb for category
  upload() {
    // Create a root reference
    let storageRef = firebase.storage().ref();
    //Validates extension
    let file: File = (<HTMLInputElement>document.getElementById('file')).files[0];
    let supported: string[] = ['image/jpeg', 'image/jpg', 'image/png'];
    if (!supported.some(t => t == file.type.trim().toLowerCase())) {
      Swal({
        type: 'error',
        title: 'Error',
        html: 'La imagen sólo puede ser del tipo JPEG, JPG o PNG' +
          '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsAccept" type="button" role="button"" class="customSwalBtnRed">' + 'Aceptar' + '</button>',
        showCancelButton: false,
        showConfirmButton: false,
      });
      let btn3 = document.getElementById("btnGiveOptionsAccept");
      btn3.addEventListener("click", (e: Event) => {
        Swal.close();
      });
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

  setMax(number) {
    if (number) {
      this.restaurant.openTableMargin = parseInt(number);
      if (this.restaurant.openTableMargin > 120) {
        this.restaurant.openTableMargin = 120;
      }
    }
  }
  setMaxTa(number) {
    if (number) {
      this.restaurant.takeAwayMargin = parseInt(number);
      if (this.restaurant.takeAwayMargin > 60) {
        this.restaurant.takeAwayMargin = 60;
      }
    }
  }
  decrement() {
    if (this.restaurant.stay > 15) {
      this.restaurant.stay -= 15;
    }
  }
  increment() {
    if (this.restaurant.stay < 180) {
      this.restaurant.stay += 15;
    }
  }

  marginTaInfo() {
    Swal({
      type: 'info',
      title: 'Margen de Take Away',
      html: 'El margen de entrega de Take Away se refiere al tiempo minimo necesario (en minutos) que el restaurante necesita para entregar un pedido. De forma que los clientes no puedan concretar una entrega antes de que haya pasado dicho tiempo' +
        '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsAccept" type="button" role="button"" class="customSwalBtnRed">' + 'Aceptar' + '</button>',
      showCancelButton: false,
      showConfirmButton: false,
    });
    let btn3 = document.getElementById("btnGiveOptionsAccept");
    btn3.addEventListener("click", (e: Event) => {
      Swal.close();
    });
  }

  autorize_mp() {
    const app_id = mercadoPago.app_id;
    const redirect_url = mercadoPago.redirect_url + `?resto_id=${this.restaurant.name}`;
    const url = `https://auth.mercadopago.com.uy/authorization?client_id=${app_id}&response_type=code&platform_id=mp&redirect_uri=${redirect_url}`;
    window.open(url);
    window.onfocus = () => {
      this.settingProvider.restoGavePermissions(this.restaurant.name).then(res => {
        this.billingAutorization = res;
      });
    }
  }
  getBillingStatus() {
    return BillingAutorization;
  }

  openMenu() {
    this.menu.open();
  }
}
