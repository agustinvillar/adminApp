import { Component } from '@angular/core';
import { IonicPage, NavController, NavParams, ViewController, ToastController } from 'ionic-angular';
import { FormGroup, FormBuilder, FormControl, Validators, AbstractControl } from '@angular/forms';
import { Store } from '../../models/store';
import Swal from 'sweetalert2';
import { StoreProvider } from '../../providers/store/store';
import { CommonCodeProvider } from '../../providers/common-code/common-code';
import moment from 'moment';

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
export class ModalTimePage {
  timeForm: FormGroup;
  restaurant: Store;
  type: number
  timeArray:any[];


  constructor(public navCtrl: NavController, public navParams: NavParams,
    public toastCtrl: ToastController, public viewCtrl: ViewController,
    public formBuilder: FormBuilder, public storeProvider: StoreProvider, public commonCodeProvider: CommonCodeProvider) {
    this.restaurant = this.navParams.get("resto");
    this.timeArray = this.generateTimeArray("00:00","23:45");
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
        this.timeForm.addControl(x.name + 'tableOfTwoQty', (new FormControl(x.tableOfTwoQty)));
        this.timeForm.addControl(x.name + 'tableOfFourQty', (new FormControl(x.tableOfFourQty)));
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
    let controls = this.timeForm.controls;
    let flag = false;
    let day;
    let pos;
    let yesterday;
   
    for (let i=0; i< this.restaurant.daysSchedule.length; i++) {
      day = this.restaurant.daysSchedule[i];
      if (!controls[day.name + "Open24Hours"].value) {
        if (controls[day.name + "Open"].value) {
          flag = true;
          if ((!this.timeForm.controls[day.name + "FirstOpen"].value || !this.timeForm.controls[day.name + "FirstCloses"].value)) {
            throw 'Marco el ' + day.name + ' como abierto pero no completo sus horarios';
          }
          if (!this.timeForm.controls[day.name + "FirstOpen"].valid) {
            throw 'El horario de apertura del ' + day.name + ' no es valido';
          }
          if (!this.timeForm.controls[day.name + "FirstCloses"].valid) {
            throw 'El horario de cierre del ' + day.name + ' no es valido';
          }
          if (this.timeForm.controls[day.name + "FirstCloses"].value == this.timeForm.controls[day.name + "FirstOpen"].value) {
            throw 'El horario de cierre del ' + day.name + ' no puede ser igual al horario de apertura';
          }
          if (day.secondShift) {
            if ((!this.timeForm.controls[day.name + "SecondOpen"].value || !this.timeForm.controls[day.name + "SecondCloses"].value)) {
              throw 'Marco un segundo horario para el ' + day.name + ' pero no completo sus horarios';
            }
            if (!this.timeForm.controls[day.name + "SecondOpen"].valid) {
              throw 'El segundo horario de apertura del ' + day.name + ' no es valido';
            }
            if (!this.timeForm.controls[day.name + "SecondCloses"].valid) {
              throw 'El segundo horario de cierre del ' + day.name + ' no es valido';
            }
            if (this.timeForm.controls[day.name + "SecondCloses"].value == this.timeForm.controls[day.name + "SecondOpen"].value) {
              throw 'El segundo horario  de cierre del ' + day.name + ' no puede ser igual al horario de apertura';
            }
            if (!this.validateDates(this.timeForm.controls[day.name + "FirstOpen"].value, this.timeForm.controls[day.name + "FirstCloses"].value, this.timeForm.controls[day.name + "SecondOpen"].value, this.timeForm.controls[day.name + "SecondCloses"].value, this.timeForm.controls[day.name + "Open24Hours"].value)) {
              throw 'El segundo horario no puede interponerse con el primero';
            }
            day.secondOpen = this.timeForm.controls[day.name + "SecondOpen"].value;
            day.secondCloses = this.timeForm.controls[day.name + "SecondCloses"].value;
          }
          let now = moment().format('YYYY-MM-DD');
          let firstOpen = moment(now +' '+ this.timeForm.controls[day.name + "FirstOpen"].value, 'YYYY-MM-DD HH:mm');
          if(i==0){
            pos = 6;
          }else{
            pos = i-1;
          }
          yesterday = this.restaurant.daysSchedule[pos];
          if(yesterday.firstCloses){
            let prevDayFirstCloses =  moment(now +' '+ this.timeForm.controls[yesterday.name + "FirstCloses"].value, 'YYYY-MM-DD HH:mm');
            if(yesterday.secondCloses){
              let prevDaySecondCloses = moment(now +' '+ this.timeForm.controls[yesterday.name + "SecondCloses"].value, 'YYYY-MM-DD HH:mm');
              if(firstOpen<=prevDaySecondCloses){
                throw 'El horario de apertura ('+firstOpen.format("HH:mm")+') del '+day.name+' no debe ser menor ni igual al horario de cierre ('+prevDaySecondCloses.format("HH:mm")+') del '+yesterday.name;
              }
            }else if(firstOpen<=prevDayFirstCloses){
              throw 'El horario de apertura ('+firstOpen.format("HH:mm")+') del '+day.name+' no debe ser menor ni igual al horario de cierre ('+prevDayFirstCloses.format("HH:mm")+') del '+yesterday.name;
            }
          }
          day.open = true;
          day.open24Hours = false;
          day.firstOpen = this.timeForm.controls[day.name + "FirstOpen"].value;
          day.firstCloses = this.timeForm.controls[day.name + "FirstCloses"].value;
        }
      } else {
        flag = true;
        day.open = true;
        day.secondShift = false;
        day.open24Hours = this.timeForm.controls[day.name + "Open24Hours"].value;
      }
      console.log(this.restaurant.daysSchedule);
    }
    if (!flag) {
      throw 'Debe marcar algun dia como abierto';
    }
  }

  validateBookingHours() {
    let controls = this.timeForm.controls;
    let flag = false;
    let day;
    for (let i=0; i< this.restaurant.daysSchedule.length; i++) {
      day = this.restaurant.daysSchedule[i];
      if (day.open && !controls[day.name + "disableBookings"].value) {
        if (controls[day.name + "bookingMinTime"].value || controls[day.name + "bookingMaxTime"].value) {
          if (!controls[day.name + "bookingMinTime"].value || !controls[day.name + "bookingMaxTime"].value) {
            throw 'Debe completar todos los campos o dejarlos vacios.';
          }
          if (!this.timeForm.controls[day.name + "bookingMinTime"].valid) {
            throw 'El horario minimo del ' + day.name + ' no es valido';
          }
          if (!this.timeForm.controls[day.name + "bookingMaxTime"].valid) {
            throw 'El horario maximo del ' + day.name + ' no es valido';
          }
          let now = moment().format('YYYY-MM-DD');
          let valueMin = moment(now +' '+ controls[day.name + "bookingMinTime"].value, 'YYYY-MM-DD HH:mm');
          let valueMax = moment(now +' '+ controls[day.name + "bookingMaxTime"].value, 'YYYY-MM-DD HH:mm');
          let firstOpen = moment(now +' '+ day.firstOpen, 'YYYY-MM-DD HH:mm');
          let firstCloses = moment(now +' '+ day.firstCloses, 'YYYY-MM-DD HH:mm');

          if (firstCloses < firstOpen) {
            firstCloses.add(1, 'days');
          }
            if (day.secondShift) {
              let secondOpen = moment(now +' '+ day.secondOpen, 'YYYY-MM-DD HH:mm');
              let secondCloses = moment(now +' '+ day.secondCloses, 'YYYY-MM-DD HH:mm');
              if(valueMin> valueMax){
                valueMax.add(1, 'days');
              }
              if (secondCloses < secondOpen) {
                secondCloses.add(1, 'days');
              }
              if ((valueMin < firstOpen && valueMin < secondOpen) || (valueMax > secondCloses && valueMax > firstCloses)) {
                throw 'El horario minimo de reserva debe estar comprendido en alguno de los dos horarios especificado para el ' + day.name + " entre: " + day.firstOpen + " y " + day.firstCloses + " o " + day.secondOpen + " y " + day.secondCloses;
              }
            } else if (!day.open24Hours) {
              if (valueMin < firstOpen) {
                throw 'El horario minimo de reserva debe estar comprendido en alguno de los dos horarios especificado para el ' + day.name + " entre: " + day.firstOpen + " y " + day.firstCloses;
              }
              if (controls[day.name + "bookingMinTime"].value == controls[day.name + "bookingMaxTime"].value) {
                throw 'Los horarios para el ' + day.name + ' no pueden ser iguales';
              }
              if (!this.restaurant.stay) {
                throw 'Debe marcar una estadia promedio en mesa antes de poder definir horarios';
              }
              if (Math.abs(moment(controls[day.name + "bookingMinTime"].value, 'HH:mm').diff(moment(controls[day.name + "bookingMaxTime"].value, 'HH:mm'), 'minutes')) < this.restaurant.stay) {
                throw 'La diferencia entre los horarios para el ' + day.name + ' tiene que ser mayor a la estadia promedio en mesa';
              }

            }
        }
        day.tableOfTwoQty = this.timeForm.controls[day.name + "tableOfTwoQty"].value;
        day.tableOfFourQty = this.timeForm.controls[day.name + "tableOfFourQty"].value;
        day.disableBookings = this.timeForm.controls[day.name + "disableBookings"].value;
        day.bookingMinTime = this.timeForm.controls[day.name + "bookingMinTime"].value;
        day.bookingMaxTime = this.timeForm.controls[day.name + "bookingMaxTime"].value;
      }
    }
  }

  validateDates(firstOpen, firstCloses, secondOpen, secondCloses, open24Hours) {
    if (!open24Hours) {
      if (firstCloses < firstOpen) {
        return secondOpen < secondCloses && secondCloses < firstOpen && secondOpen > firstCloses;
      } else if (secondOpen < firstOpen) {
        let aux1 = secondOpen;
        let aux2 = secondCloses;
        secondOpen = firstOpen;
        secondCloses = firstCloses;
        firstOpen = aux1;
        firstCloses = aux2;
        return firstOpen < firstCloses && secondOpen < secondCloses && secondCloses < firstOpen;
      } else if (secondOpen < firstCloses) {
        return secondOpen < secondCloses && firstOpen < firstCloses && secondCloses < firstOpen
      } else if (secondCloses < secondOpen) {
        return firstOpen < firstCloses && secondCloses < firstOpen && firstCloses < secondOpen;
      }
      return firstOpen < firstCloses && secondOpen > firstCloses && secondCloses > secondOpen;
    }
    return true;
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
      name: 'Lunes',
      open: false,
      open24Hours: false,
    }
    this.restaurant.daysSchedule[1] = {
      name: 'Martes',
      open: false,
      open24Hours: false,
    }
    this.restaurant.daysSchedule[2] = {
      name: 'Miercoles',
      open: false,
      open24Hours: false,
    }
    this.restaurant.daysSchedule[3] = {
      name: 'Jueves',
      open: false,
      open24Hours: false,
    }
    this.restaurant.daysSchedule[4] = {
      name: 'Viernes',
      open: false,
      open24Hours: false,
    }
    this.restaurant.daysSchedule[5] = {
      name: 'Sabado',
      open: false,
      open24Hours: false,
    }
    this.restaurant.daysSchedule[6] = {
      name: 'Domingo',
      open: false,
      open24Hours: false,
    }
  }

  generateTimeArray(start, end){
    let arrayToReturn = [];
    let now = moment(moment(),'YYYY-MM-DD').format('YYYY-MM-DD');
    let momentEnd = moment(now+" "+end, 'YYYY-MM-DD HH:mm');
    let momentStart  = moment(now+" "+start, 'YYYY-MM-DD HH:mm');
    while(momentEnd>=momentStart){
      arrayToReturn.push(momentStart.format('HH:mm'));
      momentStart.add(15,'minutes');
    }
    return arrayToReturn;
  }

//   select(controlName, value){
// debugger;
//   }

}
