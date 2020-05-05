import { Component } from '@angular/core';
import { NavParams, ViewController, Events } from 'ionic-angular';
import { FormGroup, FormBuilder, FormControl, Validators, AbstractControl } from '@angular/forms';
import { Store } from '../../models/store';
import Swal from 'sweetalert2';
import { CommonCodeProvider } from '../../providers/common-code/common-code';
import moment from 'moment';
import { ModalPage } from '../abstracts/modal';
import * as Enums from '../../app/enums';
import { PageTypeInterface } from '../interfaces/pageType';

/**
 * Generated class for the ModalreasonsPage page.
 *
 * See https://ionicframework.com/docs/components/#navigation for more info on
 * Ionic pages and navigation.
 */

@Component({
  selector: 'page-modalTime',
  templateUrl: 'modalTime.html',
})
export class ModalTimePage extends ModalPage implements PageTypeInterface {
  timeForm: FormGroup;
  restaurant: Store;
  type: number
  timeArray: any[];
  timeBookArray: any[];


  constructor(public navParams: NavParams,
    public viewCtrl: ViewController,
    public formBuilder: FormBuilder, public commonCodeProvider: CommonCodeProvider,
    public events: Events) {
    super(viewCtrl, events)
    this.restaurant = this.navParams.get("resto");
    this.timeArray = this.generateTimeArray("00:00", "23:45", false);
    this.timeBookArray = this.generateTimeArray("00:00", "23:45", true);
    this.type = this.navParams.get("type");
    if (!this.restaurant.daysSchedule || this.restaurant.daysSchedule.length != 7) {
      if (this.restaurant.daysSchedule && this.restaurant.daysSchedule.length != 7) {
        this.errorSwal("Hubo un error en los dias de la semana, se han generado nuevamente. por favor vuelva a ingresar los horarios");
      }
      this.generateNewSchedule();
    }
    // if(!this.restaurant.openMonday){
    //     this.restaurant.openMonday = false;
    // }
    if (this.type == 0) {
      this.timeForm = formBuilder.group({
        open: '',
        closes: '',
        secondShift: false,
        secondOpen: '',
        secondCloses: ''
      });
      let control = this.timeForm.controls;
      this.restaurant.daysSchedule.forEach(x => {
        this.timeForm.addControl(x.name + 'Open', (new FormControl(x.open, Validators.compose([this.timeValidator()]))));
        this.timeForm.addControl(x.name + 'FirstOpen', (new FormControl(x.firstOpen, Validators.compose([this.timeValidator()]))));
        this.timeForm.addControl(x.name + 'FirstCloses', (new FormControl(x.firstCloses, Validators.compose([this.timeValidator()]))));
        this.timeForm.addControl(x.name + 'SecondOpen', new FormControl(x.secondOpen, Validators.compose([this.timeValidator()])));
        this.timeForm.addControl(x.name + 'SecondCloses', new FormControl(x.secondCloses, Validators.compose([this.timeValidator()])));
        this.timeForm.addControl(x.name + 'Open24Hours', new FormControl(x.open24Hours));
        this.timeForm.addControl(x.name + 'Open', (new FormControl(x.open)));
        this.timeForm.addControl(x.name + 'disableBookings', (new FormControl(x.disableBookings)));
        this.timeForm.addControl(x.name + 'bookingGuestQty', (new FormControl(x.bookingGuestQty)));
        this.timeForm.addControl(x.name + 'bookingMinTime', (new FormControl(x.bookingMinTime, Validators.compose([this.timeValidator()]))));
        this.timeForm.addControl(x.name + 'bookingMaxTime', (new FormControl(x.bookingMaxTime, Validators.compose([this.timeValidator()]))));
      });
    } else {
      this.timeForm = formBuilder.group({
        minTime: '',
        maxTime: '',
        disableBookings: ''
      });
      let control = this.timeForm.controls;
      this.restaurant.daysSchedule.forEach(x => {
        this.timeForm.addControl(x.name + 'Open', (new FormControl(x.open)));
        this.timeForm.addControl(x.name + 'disableBookings', (new FormControl(x.disableBookings)));
        this.timeForm.addControl(x.name + 'bookingGuestQty', (new FormControl(x.bookingGuestQty)));
        this.timeForm.addControl(x.name + 'bookingMinTime', (new FormControl(x.bookingMinTime, Validators.compose([this.timeValidator()]))));
        this.timeForm.addControl(x.name + 'bookingMaxTime', (new FormControl(x.bookingMaxTime, Validators.compose([this.timeValidator()]))));
      });
    }

  }
  dismissModal() {
    this.viewCtrl.dismiss();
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
    this.setValuesToStore();
    this.commonCodeProvider.validateForm(this.restaurant);
  }

  validateBookingHours() {
    this.setValuesToStore();
    this.commonCodeProvider.validateBookingHours(this.restaurant);

  }
  setValuesToStore() {
    let day;
    for (let i = 0; i < this.restaurant.daysSchedule.length; i++) {
      day = this.restaurant.daysSchedule[i];
      if (this.type == 0) {
        day.open = this.timeForm.controls[day.name + "Open"].value;
        day.open24Hours = this.timeForm.controls[day.name + "Open24Hours"].value;
        if (!day.open24Hours) {
          if (day.secondShift) {
            day.secondOpen = this.timeForm.controls[day.name + "SecondOpen"].value;
            day.secondCloses = this.timeForm.controls[day.name + "SecondCloses"].value;
          }
          day.firstOpen = this.timeForm.controls[day.name + "FirstOpen"].value;
          day.firstCloses = this.timeForm.controls[day.name + "FirstCloses"].value;
        }
      }
      day.disableBookings = this.timeForm.controls[day.name + "disableBookings"].value
      if (!day.disableBookings) {
        day.bookingGuestQty = this.timeForm.controls[day.name + "bookingGuestQty"].value;
        if (this.timeForm.controls[day.name + "bookingMinTime"].value != this.timeBookArray[0]) {
          day.bookingMinTime = this.timeForm.controls[day.name + "bookingMinTime"].value;
        } else {
          day.bookingMinTime = undefined;
        }
        if (this.timeForm.controls[day.name + "bookingMaxTime"].value != this.timeBookArray[0]) {
          day.bookingMaxTime = this.timeForm.controls[day.name + "bookingMaxTime"].value;
        } else {
          day.bookingMaxTime = undefined;
        }
      }
    }
  }


  toogleSecondTime(day) {
    let i = this.commonCodeProvider.getDaysArrayPos(day)
    this.restaurant.daysSchedule[i].secondShift = !this.restaurant.daysSchedule[i].secondShift;
  }

  toggleTime(day) {
    let i = this.commonCodeProvider.getDaysArrayPos(day);
    this.restaurant.daysSchedule[i].open = !this.restaurant.daysSchedule[i].open;
  }


  save() {
    try {
      if (this.type == 0) {
        this.validateForm();
      } else {
        this.validateBookingHours();
      }
      let data = { 'resto': this.restaurant };
      this.viewCtrl.dismiss(data);
    } catch (err) {
      this.errorSwal(err);
    }
  }

  errorSwal(error) {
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

  generateNewSchedule() {
    this.restaurant.daysSchedule = [];
    this.restaurant.daysSchedule[0] = {
      name: 'Domingo',
      open: false,
      open24Hours: false,
    }
    this.restaurant.daysSchedule[1] = {
      name: 'Lunes',
      open: false,
      open24Hours: false,
    }
    this.restaurant.daysSchedule[2] = {
      name: 'Martes',
      open: false,
      open24Hours: false,
    }
    this.restaurant.daysSchedule[3] = {
      name: 'Miercoles',
      open: false,
      open24Hours: false,
    }
    this.restaurant.daysSchedule[4] = {
      name: 'Jueves',
      open: false,
      open24Hours: false,
    }
    this.restaurant.daysSchedule[5] = {
      name: 'Viernes',
      open: false,
      open24Hours: false,
    }
    this.restaurant.daysSchedule[6] = {
      name: 'Sabado',
      open: false,
      open24Hours: false,
    }
  }

  generateTimeArray(start, end, book) {
    let arrayToReturn = [];
    if (book) {
      arrayToReturn.push("(Dejar Vacio)")
    }
    let now = moment(moment(), 'YYYY-MM-DD').format('YYYY-MM-DD');
    let momentEnd = moment(now + " " + end, 'YYYY-MM-DD HH:mm');
    let momentStart = moment(now + " " + start, 'YYYY-MM-DD HH:mm');
    while (momentEnd >= momentStart) {
      arrayToReturn.push(momentStart.format('HH:mm'));
      momentStart.add(15, 'minutes');
    }
    return arrayToReturn;
  }

  checkSecondAvailable(day) {
    let firstOpen = this.timeForm.controls[day.name + "FirstOpen"].value;
    let firstCloses = this.timeForm.controls[day.name + "FirstCloses"].value;
    if (firstOpen > firstCloses) {
      day.secondShift = false;
    }
  }
  getType() {
    return Enums.PageType.Modal
  }
}
