import { Component } from '@angular/core';
import { IonicPage, NavController, NavParams, ViewController, ToastController } from 'ionic-angular';
import { FormGroup, FormBuilder, FormControl, Validators, AbstractControl } from '@angular/forms';
import { Store } from '../../models/store';
import Swal from 'sweetalert2';
import { StoreProvider } from '../../providers/store/store';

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


  constructor(public navCtrl: NavController, public navParams: NavParams,
    public toastCtrl: ToastController, public viewCtrl: ViewController,
    public formBuilder: FormBuilder, public storeProvider: StoreProvider) {
    this.restaurant = this.navParams.get("resto");
    // if(!this.restaurant.openMonday){
    //     this.restaurant.openMonday = false;
    // }
    this.timeForm = formBuilder.group({
      mondayOpen: new FormControl(this.restaurant.mondayOpen, Validators.compose([this.timeValidator()])),
      mondayCloses: new FormControl(this.restaurant.mondayCloses, Validators.compose([this.timeValidator()])),
      secondMondayOpen: new FormControl(this.restaurant.secondMondayOpen),
      secondMondayCloses: new FormControl(this.restaurant.secondMondayCloses),
      openMonday: new FormControl(this.restaurant.openMonday),
      tuesdayOpen: new FormControl(this.restaurant.tuesdayOpen, Validators.compose([this.timeValidator()])),
      tuesdayCloses: new FormControl(this.restaurant.tuesdayCloses, Validators.compose([this.timeValidator()])),
      secondTuesdayOpen: new FormControl(this.restaurant.secondTuesdayOpen),
      secondTuesdayCloses: new FormControl(this.restaurant.secondTuesdayCloses),
      openTuesday: new FormControl(this.restaurant.openTuesday),
      wednesdayOpen: new FormControl(this.restaurant.wednesdayOpen, Validators.compose([this.timeValidator()])),
      wednesdayCloses: new FormControl(this.restaurant.wednesdayCloses, Validators.compose([this.timeValidator()])),
      secondWednesdayOpen: new FormControl(this.restaurant.secondWednesdayOpen),
      secondWednesdayCloses: new FormControl(this.restaurant.secondWednesdayCloses),
      openWednesday: new FormControl(this.restaurant.openWednesday),
      thursdayOpen: new FormControl(this.restaurant.thursdayOpen, Validators.compose([this.timeValidator()])),
      thursdayCloses: new FormControl(this.restaurant.thursdayCloses, Validators.compose([this.timeValidator()])),
      secondThursdayOpen: new FormControl(this.restaurant.secondThursdayOpen),
      secondThursdayCloses: new FormControl(this.restaurant.secondThursdayCloses),
      openThursday: new FormControl(this.restaurant.openThursday),
      fridayOpen: new FormControl(this.restaurant.fridayOpen, Validators.compose([this.timeValidator()])),
      fridayCloses: new FormControl(this.restaurant.fridayCloses, Validators.compose([this.timeValidator()])),
      secondFridayOpen: new FormControl(this.restaurant.secondFridayOpen),
      secondFridayCloses: new FormControl(this.restaurant.secondFridayCloses),
      openFriday: new FormControl(this.restaurant.openFriday),
      saturdayOpen: new FormControl(this.restaurant.saturdayOpen, Validators.compose([this.timeValidator()])),
      saturdayCloses: new FormControl(this.restaurant.saturdayCloses, Validators.compose([this.timeValidator()])),
      secondSaturdayOpen: new FormControl(this.restaurant.secondSaturdayOpen),
      secondSaturdayCloses: new FormControl(this.restaurant.secondSaturdayCloses),
      openSaturday: new FormControl(this.restaurant.openSaturday),
      sundayOpen: new FormControl(this.restaurant.sundayOpen, Validators.compose([this.timeValidator()])),
      sundayCloses: new FormControl(this.restaurant.sundayCloses, Validators.compose([this.timeValidator()])),
      secondSundayOpen: new FormControl(this.restaurant.secondSundayOpen),
      secondSundayCloses: new FormControl(this.restaurant.secondSundayCloses),
      openSunday: new FormControl(this.restaurant.openSunday),
    });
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
    if (controls.openMonday.value) {

      if ((!controls.mondayOpen.value || !controls.mondayCloses.value)) {
        throw 'Marco el Lunes como abierto pero no completo sus horarios';
      }
      if (!controls.mondayOpen.valid) {
        throw 'El horario de apertura del Lunes no es valido';
      }
      if (!controls.mondayCloses.valid) {
        throw 'El horario de cierre del Lunes no es valido';
      }
      if (this.restaurant.mondaySecondShift) {
        if ((!controls.secondMondayOpen.value || !controls.secondMondayCloses.value)) {
          throw 'Marco un segundo horario para el Lunes pero no completo sus horarios';
        }
        if (!this.validateDates(controls.mondayOpen.value, controls.mondayCloses.value, controls.secondMondayOpen.value, controls.secondMondayCloses.value)) {
          throw 'El segundo horario no puede interponerse con el primero';
        }
        this.restaurant.secondMondayOpen = controls.secondMondayOpen.value;
        this.restaurant.secondMondayCloses = controls.secondMondayCloses.value;
      }
      this.restaurant.openMonday = true;
      this.restaurant.mondayOpen = controls.mondayOpen.value
      this.restaurant.mondayCloses = controls.mondayCloses.value;
    }
    if (controls.openTuesday.value) {
      if ((!controls.tuesdayOpen.value || !controls.tuesdayCloses.value)) {
        throw 'Marco el Martes como abierto pero no completo sus horarios';
      }
      if (!controls.tuesdayOpen.valid) {
        throw 'El horario de apertura del Martes no es valido';
      }
      if (!controls.tuesdayCloses.valid) {
        throw 'El horario de cierre del Martes no es valido';
      }
      if (this.restaurant.tuesdaySecondShift) {
        if ((!controls.secondTuesdayOpen.value || !controls.secondTuesdayCloses.value)) {
          throw 'Marco un segundo horario para el Martes pero no completo sus horarios';
        }
        if (!this.validateDates(controls.tuesdayOpen.value, controls.tuesdayCloses.value, controls.secondTuesdayOpen.value, controls.secondTuesdayCloses.value)) {
          throw 'El segundo horario no puede interponerse con el primero';
        }
        this.restaurant.secondTuesdayOpen = controls.secondTuesdayOpen.value;
        this.restaurant.secondTuesdayCloses = controls.secondTuesdayCloses.value;
      }
      this.restaurant.openTuesday = true;
      this.restaurant.tuesdayOpen = controls.tuesdayOpen.value
      this.restaurant.tuesdayCloses = controls.tuesdayCloses.value;
    }
    if (controls.openWednesday.value) {
      if ((!controls.wednesdayOpen.value || !controls.wednesdayCloses.value)) {
        throw 'Marco el Miercoles como abierto pero no completo sus horarios';
      }
      if (!controls.wednesdayOpen.valid) {
        throw 'El horario de apertura del Miercoles no es valido';
      }
      if (!controls.wednesdayCloses.valid) {
        throw 'El horario de cierre del Miercoles no es valido';
      }
      if (this.restaurant.wednesdaySecondShift) {
        if ((!controls.secondWednesdayOpen.value || !controls.secondWednesdayCloses.value)) {
          throw 'Marco un segundo horario para el Miercoles pero no completo sus horarios';
        }
        if (!this.validateDates(controls.wednesdayOpen.value, controls.wednesdayCloses.value, controls.secondWednesdayOpen.value, controls.secondWednesdayCloses.value)) {
          throw 'El segundo horario no puede interponerse con el primero';
        }
        this.restaurant.secondWednesdayOpen = controls.secondWednesdayOpen.value;
        this.restaurant.secondWednesdayCloses = controls.secondWednesdayCloses.value;
      }
      this.restaurant.openWednesday = true;
      this.restaurant.wednesdayOpen = controls.wednesdayOpen.value
      this.restaurant.wednesdayCloses = controls.wednesdayCloses.value;
    }
    if (controls.openThursday.value) {
      if ((!controls.thursdayOpen.value || !controls.thursdayCloses.value)) {
        throw 'Marco el Jueves como abierto pero no completo sus horarios';
      }
      if (!controls.thursdayOpen.valid) {
        throw 'El horario de apertura del Jueves no es valido';
      }
      if (!controls.thursdayCloses.valid) {
        throw 'El horario de cierre del Jueves no es valido';
      }
      if (this.restaurant.thursdaySecondShift) {
        if ((!controls.secondThursdayOpen.value || !controls.secondThursdayCloses.value)) {
          throw 'Marco un segundo horario para el Jueves pero no completo sus horarios';
        }
        if (!this.validateDates(controls.thursdayOpen.value, controls.thursdayCloses.value, controls.secondThursdayOpen.value, controls.secondThursdayCloses.value)) {
          throw 'El segundo horario no puede interponerse con el primero';
        }
        this.restaurant.secondThursdayOpen = controls.secondThursdayOpen.value;
        this.restaurant.secondThursdayCloses = controls.secondThursdayCloses.value;
      }
      this.restaurant.openThursday = true;
      this.restaurant.thursdayOpen = controls.thursdayOpen.value
      this.restaurant.thursdayCloses = controls.thursdayCloses.value;
    }
    if (controls.openFriday.value) {
      if ((!controls.fridayOpen.value || !controls.fridayCloses.value)) {
        throw 'Marco el Viernes como abierto pero no completo sus horarios';
      }
      if (!controls.fridayOpen.valid) {
        throw 'El horario de apertura del Viernes no es valido';
      }
      if (!controls.fridayCloses.valid) {
        throw 'El horario de cierre del Viernes no es valido';
      }
      if (this.restaurant.fridaySecondShift) {
        if ((!controls.secondFridayOpen.value || !controls.secondFridayCloses.value)) {
          throw 'Marco un segundo horario para el Viernes pero no completo sus horarios';
        }
        if (!this.validateDates(controls.fridayOpen.value, controls.fridayCloses.value, controls.secondFridayOpen.value, controls.secondFridayCloses.value)) {
          throw 'El segundo horario no puede interponerse con el primero';
        }
        this.restaurant.secondFridayOpen = controls.secondFridayOpen.value;
        this.restaurant.secondFridayCloses = controls.secondFridayCloses.value;
      }
      this.restaurant.openFriday = true;
      this.restaurant.fridayOpen = controls.fridayOpen.value
      this.restaurant.fridayCloses = controls.fridayCloses.value;
    }
    if (controls.openSaturday.value) {
      if ((!controls.saturdayOpen.value || !controls.saturdayCloses.value)) {
        throw 'Marco el Sabado como abierto pero no completo sus horarios';
      }
      if (!controls.saturdayOpen.valid) {
        throw 'El horario de apertura del Sabado no es valido';
      }
      if (!controls.saturdayCloses.valid) {
        throw 'El horario de cierre del Sabado no es valido';
      }
      if (this.restaurant.saturdaySecondShift) {
        if ((!controls.secondSaturdayOpen.value || !controls.secondSaturdayCloses.value)) {
          throw 'Marco un segundo horario para el Sabado pero no completo sus horarios';
        }
        if (!this.validateDates(controls.saturdayOpen.value, controls.saturdayCloses.value, controls.secondSaturdayOpen.value, controls.secondSaturdayCloses.value)) {
          throw 'El segundo horario no puede interponerse con el primero';
        }
        this.restaurant.secondSaturdayOpen = controls.secondSaturdayOpen.value;
        this.restaurant.secondSaturdayCloses = controls.secondSaturdayCloses.value;
      }
      this.restaurant.openSaturday = true;
      this.restaurant.saturdayOpen = controls.saturdayOpen.value
      this.restaurant.saturdayCloses = controls.saturdayCloses.value;
    }
    if (controls.openSunday.value) {
      if ((!controls.sundayOpen.value || !controls.sundayCloses.value)) {
        throw 'Marco el Domingo como abierto pero no completo sus horarios';
      }
      if (!controls.sundayOpen.valid) {
        throw 'El horario de apertura del Domingo no es valido';
      }
      if (!controls.sundayCloses.valid) {
        throw 'El horario de cierre del Domingo no es valido';
      }
      if (this.restaurant.sundaySecondShift) {
        if ((!controls.secondSundayOpen.value || !controls.secondSundayCloses.value)) {
          throw 'Marco un segundo horario para el Domingo pero no completo sus horarios';
        }
        if (!this.validateDates(controls.sundayOpen.value, controls.sundayCloses.value, controls.secondSundayOpen.value, controls.secondSundayCloses.value)) {
          throw 'El segundo horario no puede interponerse con el primero';
        }
        this.restaurant.secondSundayOpen = controls.secondSundayOpen.value;
        this.restaurant.secondSundayCloses = controls.secondSundayCloses.value;
      }
      this.restaurant.openSunday = true;
      this.restaurant.sundayOpen = controls.sundayOpen.value
      this.restaurant.sundayCloses = controls.sundayCloses.value;
    }
  }

  validateDates(firstOpen, firstCloses, secondOpen, secondCloses) {
    if (firstCloses < firstOpen) {
      return secondOpen < secondCloses && secondCloses < firstOpen && secondOpen > firstCloses;
    } else if (secondOpen < firstOpen) {
      let aux1 =  secondOpen;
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



  toogleSecondTime(day) {
    switch (day) {
      case "Lunes": {
        this.restaurant.mondaySecondShift = !this.restaurant.mondaySecondShift;
        break;
      }
      case "Martes": {
        this.restaurant.tuesdaySecondShift = !this.restaurant.tuesdaySecondShift;
        break;
      }
      case "Miercoles": {
        this.restaurant.wednesdaySecondShift = !this.restaurant.wednesdaySecondShift;
        break;
      }
      case "Jueves": {
        this.restaurant.thursdaySecondShift = !this.restaurant.thursdaySecondShift;
        break;
      }
      case "Viernes": {
        this.restaurant.fridaySecondShift = !this.restaurant.fridaySecondShift;
        break;
      }
      case "Sabado": {
        this.restaurant.saturdaySecondShift = !this.restaurant.saturdaySecondShift;
        break;
      }
      case "Domingo": {
        this.restaurant.sundaySecondShift = !this.restaurant.sundaySecondShift;
        break;
      }
    }
  }


  save() {
    try {
      this.validateForm();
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

}
