import { Component } from '@angular/core';
import { NavController, NavParams, LoadingController, ModalController, ViewController, AlertController } from 'ionic-angular';
import { BookingProvider } from '../../providers/booking/booking';
import moment from 'moment';
import { CalendarModal, CalendarModalOptions, DayConfig, CalendarResult } from "ion2-calendar";
import Swal from 'sweetalert2';
import { Store } from '../../models/store';
import { StoreProvider } from '../../providers/store/store';
import { FormGroup, FormControl, Validators, FormBuilder } from '@angular/forms';
import { GeneralProvider } from '../../providers/API/general/general';
import { CommonCodeProvider } from '../../providers/common-code/common-code';
import { SettingProvider } from '../../providers/setting/setting';
import { ZERO_HOURS } from './../../providers/constants';
import { TWENTY_THREE_FORTY_FIVE } from './../../providers/constants';
import { TWENTY_FOUR } from './../../providers/constants';
/**
 * Generated class for the ModalmanualbookingPage page.
 *
 * See https://ionicframework.com/docs/components/#navigation for more info on
 * Ionic pages and navigation.
 */

@Component({
  selector: 'page-modalmanualbooking',
  templateUrl: 'modalmanualbooking.html',
})
export class ModalmanualbookingPage {

  bookingHours: any;
  tableNumber: any;
  customerNumber: number = 2;
  bookingListFlag: boolean;
  bookingNumber: any;
  manualBooking: boolean = false;
  myDate: any;
  nextMonth: string;
  manualForm: FormGroup;
  store: Store;
  hourText: string = "Seleccione un día para ver horarios";
  isOpen: boolean = true;
  userName: string = '';
  userPhone: string = '';
  userEmail: string = '';
  myForm: FormGroup;
  selectedDate: any;
  displayedDate: any;
  selectedTime: any;
  selectedCustomers: any;
  bookingObservations: string = "";
  openedHours: number[];
  selectedHour: string = '';
  selectedHourColor: string = '#ffffff';
  selectedHourText: string = '#ff8000';
  type: 'string'; // 'string' | 'js-date' | 'moment' | 'time' | 'object'
  date: string;
  openText: string;
  _daysConfig: DayConfig[];

  constructor(public nav: NavController, public navParams: NavParams,
    public bookingProvider: BookingProvider, public loadingCtrl: LoadingController, public modalCtrl: ModalController,
    public storeProvider: StoreProvider, public viewCtrl: ViewController,
    public formBuilder: FormBuilder, private generalProvider: GeneralProvider,
    public alertCtrl: AlertController, private commonCodeProvider: CommonCodeProvider,
    public settingsProvider: SettingProvider) {

    this.store = storeProvider.getCurrent();
    let now = moment(moment(), 'YYYY-MM-DD HH:mm');
    let currentTime = moment(now.format(), moment.ISO_8601).format("HH:mm");
    this.myDate = currentTime;
    let open = this.commonCodeProvider.storeIsOpen(this.store, currentTime);
    this.isOpen = open.status
    this.openText = open.text;

    // this.selectedDate = moment(now.format(), moment.ISO_8601).format("MM-DD-YYYY");
    this.displayedDate = "";
    this.selectedDate = null;
    this.bookingListFlag = false;
    /*     this.selectedDate = moment(now.format(), moment.ISO_8601).format("YYYY-MM-DD");
        this.displayedDate = moment(this.selectedDate).format("DD [de] MMM"); */
    this.bookingHours = ['20:00', '20:15', '20:30', '20:45', '21:00', '21:45', '22:00', '22:15'];

    this.generalProvider.getServerTime().then(time => {
      let today = moment(time, 'YYYY-MM-DD HH:mm');
      let currentYear = today.year();
      let currentMonth = today.month() + 1;
      let nextMonth = currentMonth + 1;
      let firstDayNextmonth = moment(currentYear + "-" + nextMonth + "-" + 1);
      this.nextMonth = (firstDayNextmonth.add(1, 'months').date(1).subtract('days', 1)).format("YYYY-MM-DD");
      this.storeChecks();
    });

    this.manualForm = formBuilder.group({
      userName: new FormControl(this.userName, Validators.compose([Validators.required, Validators.minLength(4), Validators.maxLength(50), Validators.pattern('^[a-zA-Z ]*$')])),
      userPhone: new FormControl(this.userPhone, Validators.compose([Validators.required, Validators.minLength(7), Validators.maxLength(9), Validators.pattern('^[0-9]+$')])),
      userEmail: new FormControl(this.userEmail, Validators.compose([Validators.pattern(/^(([^<>()\[\]\\.,;:\s@"]+(\.[^<>()\[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/)]))
    })
  }

  storeChecks() {
    this.generalProvider.getServerTime().then(time => {
      let now = moment(time, 'YYYY-MM-DD HH:mm');
      let currentTime = moment(now.format(), moment.ISO_8601).format("HH:mm");
      this.myDate = currentTime;
      let result = this.commonCodeProvider.storeIsOpen(this.store, time);
      this.isOpen = result.status != false;
      this.openText = result.text;
    });
  }

  validateForm() {
    let controls = this.manualForm.controls;
    if (this.manualForm.valid) {
      this.userName = controls.userName.value;
      this.userPhone = controls.userPhone.value;
      this.userEmail = controls.userEmail.value;
    }
    else if (!controls.userEmail.valid)
      throw 'Email no válido';
    else if (!controls.userName.valid)
      throw 'Nombre de cliente no válido';
    else if (!controls.userPhone.valid)
      throw 'Teléfono no válido';
    else if (this.selectedDate == null)
      throw 'Seleccione un día por favor.';
    else if (this.selectedHour == '')
      throw 'Seleccione un horario por favor.';
  }


  openCalendar() {
    let loading = this.loadingCtrl.create({
      content: 'Cargando...'
    });
    loading.present();

    this.calculateOpenDays(this.store).then(res => {
      moment.locale('es-ES', {
        monthsShort: 'Ene_Feb_Mar_Abr_May_Jun_Jul_Ago_Set_Oct_Nov_Dic'.split('_')
      });
      const options: CalendarModalOptions = {
        monthFormat: 'MMM YYYY',
        weekdays: ['D', 'L', 'M', 'M', 'J', 'V', 'S'],
        weekStart: 1,
        to: new Date(this.nextMonth),
        defaultDate: null,
        daysConfig: this._daysConfig,
        title: "Elige el día",
        closeIcon: true,
        doneLabel: "Reservar"
      };
      let myCalendar = this.modalCtrl.create(CalendarModal, {
        options: options
      });
      myCalendar.present();
      loading.dismiss();

      myCalendar.onDidDismiss((date: CalendarResult, type: string) => {
        if (date) {
          this.selectedDate = date;
          this.displayedDate = moment(this.selectedDate.string).format("DD [de] MMM");
          this.getHoursFromDataBase();
        } else {
          this.selectedDate = null;
          this.displayedDate = "";
          this.bookingListFlag = false;
          this.hourText = "Seleccione un día para ver horarios";
        }
      });
    }).catch(() => { loading.dismiss() });
  }

  calculateOpenDays(store: Store) {
    return new Promise<any>((resolve, reject) => {
      this.generalProvider.getServerTime().then(time => {
        let today = moment(time, 'YYYY-MM-DD HH:mm');
        let todayNum = today.date();
        let daysLength = today.daysInMonth();
        let currentYear = today.year();
        let currentMonth = today.month() + 1;
        let nextMonth = currentMonth + 1;
        this._daysConfig = [];
        if (todayNum <= daysLength) {
          this.generateDaysArrayForMonth(currentYear, currentMonth, daysLength, todayNum, store, time);
        }
        if (currentMonth == 12) {
          nextMonth = 1;
          currentYear++;
        }
        let firstDayNextmonth = moment(currentYear + "-" + nextMonth + "-" + 1, 'YYYY-MM-DD');
        let daysLengthNextMonth = firstDayNextmonth.daysInMonth();
        this.generateDaysArrayForMonth(currentYear, nextMonth, daysLengthNextMonth, 1, store, time);
        resolve();
      });
    });
  }

  generateDaysArrayForMonth(currentYear, currentMonth, monthLength, startDay, store, time) {
    let flag = true;
    if (!this.store.availability) {
      this._daysConfig.push({
        date: new Date(moment(time, 'YYYY-MM-DD HH:mm').format()),
        disable: true
      })
    }
    let closedDay = this.storeProvider.checkClosedDaysAndGeneratArray(store);
    for (var i = startDay; i <= monthLength; i++) {
      let date = moment(currentYear + "-" + currentMonth + "-" + i + ' 08:00', 'YYYY-MM-DD HH:mm');
      if (closedDay && closedDay.length > 0) {
        for (let day of closedDay) {
          if (moment(date).day() == day) {
            flag = false;
            this._daysConfig.push({
              date: date.toDate(),
              disable: true
            })
          }
        }
        if (flag) {
          this._daysConfig.push({
            date: date.toDate(),
            disable: false
          })
        }
        flag = true;
      } else {
        this._daysConfig.push({
          date: date.toDate(),
          disable: false
        })
      }
      if (store.customDates) {
        for (let day of store.customDates) {
          if (day.date == moment(date).format("YYYY-MM-DD")) {
            if (!day.state) {
              this._daysConfig = this._daysConfig.filter(d => {
                return moment(d.date).format('YYYY-MM-DD') != day.date;
              });
              this._daysConfig.push({
                date: date.toDate(),
                disable: false
              });
            } else {
              this._daysConfig = this._daysConfig.filter(d => {
                return moment(d.date).format('YYYY-MM-DD') != day.date;
              });
            }
          }
        }
      }
    }
  }

  getHoursFromDataBase() {
    this.bookingHours = [];
    if (this.selectedDate) {
      this.storeProvider.getIntervalsOnce(this.store.id).then(intervals => {
        let intervalsArray: any = intervals;
        let date = moment(this.selectedDate.string, 'YYYY-MM-DD');
        let today = moment().format('YYYY-MM-DD');
        let thisHour = moment().add(this.settingsProvider.getConstantBookingTimeLimit(), "minutes").format('HH:mm');	
        let dateOnly = date.format('YYYY-MM-DD');
        let tomorroDateOnly = moment(date).add(1, 'day').format('YYYY-MM-DD');
        let hourStart = date.format('HH:mm');
        let dayOFweek = date.day();
        let dateEnd = moment(date).add(this.store.stay, 'minutes');
        let hourEnd = dateEnd.format('HH:mm');
        let dayTomorrow = this.commonCodeProvider.getTomorrow(dayOFweek);
        let interval = intervalsArray[dayOFweek].day
        let intervalTom = intervalsArray[dayTomorrow].day;
        let flagTomorrowIsOk = false;
        if (interval) {
          for (let int of interval) {
            if (dateOnly != today || int.hour >= thisHour) {
              flagTomorrowIsOk = false;
              hourStart = int.hour;
              hourEnd = moment(dateOnly + " " + int.hour, 'YYYY-MM-DD HH:mm').add(this.store.stay, 'minutes').format("HH:mm");
              if (this.commonCodeProvider.checkIfIneedToAddOneDay(dateOnly, hourStart, hourEnd)) {
                if (intervalTom && interval[interval.length - 1].hour == TWENTY_THREE_FORTY_FIVE && intervalTom[0].hour == ZERO_HOURS) {
                  if (this.storeProvider.checkIfItFits(intervalTom, tomorroDateOnly, ZERO_HOURS, hourEnd, this.store, this.customerNumber, dayOFweek)) {
                    flagTomorrowIsOk = hourEnd <= intervalTom[intervalTom.length - 1].hour && TWENTY_THREE_FORTY_FIVE == interval[interval.length - 1].hour;
                    hourEnd = TWENTY_FOUR;
                  }
                }
              } else {
                flagTomorrowIsOk = hourEnd <= interval[interval.length - 1].hour;
              }
              if (flagTomorrowIsOk && this.storeProvider.checkIfItFits(interval, tomorroDateOnly, hourStart, hourEnd, this.store, this.customerNumber, dayOFweek)) {
                this.bookingHours.push(int.hour);
              }
            }
          }
          if (this.bookingHours.length == 0) {
            this.bookingListFlag = false;
            this.hourText = "Lo sentimos, el restaurante no tiene horarios disponibles para el día seleccionado."
          }
        }
      });
    }
  }

  decrement() {
    if (this.customerNumber > 1) {
      this.customerNumber--;
      this.recalculateAvailableBookings();
    }
  }

  increment() {
    this.customerNumber++;
    this.recalculateAvailableBookings();
  }
  checkBeforeSaveBooking() {
    try {
      this.validateForm();
    }
    catch (error) {
      this.errorSwal(error);
      return;
    }
    if (this.selectedDate == null) {
      let alert = this.alertCtrl.create({
        title: 'Día',
        message: 'Elija un día por favor',
        buttons: ['OK']
      });
      return alert.present();
    }
    if (this.selectedHour == null || this.selectedHour == '') {
      let alert = this.alertCtrl.create({
        title: 'Hora',
        message: 'Elija un horario por favor',
        buttons: ['OK']
      });
      return alert.present();
    }
    Swal({
      title: 'Confirmar Reserva?',
      //  html: "",
      html: "<div style = 'display: block;padding-left: 5.5em;'> <p ><div  class='pull-left'><img src='assets/icon/icons8-restaurant-table-50.png'></div>" +
        "<div class='pull-rigth'>" +
        "<img src='assets/icon/icons8-schedule-50.png'></div></p>" +
        "<p><div  class='pull-left'>" + this.customerNumber + " Personas</div>" +
        "<div  class='pull-rigth'>" + this.displayedDate + ", " + this.selectedHour + " hrs</div></p></div>" +
        '<br><br><div class="swalButtonContainer"><button id="btnCreateBookingCancel" type="button" role="button"" class="customSwalBtnRed">' + 'Cancelar' + '</button>' +
        '<button id="btnCreateBookingOk" type="button" role="button" class="customSwalBtnGreen" >' + 'Crear Reserva' + '</button><br></div>',

      //text: 'Mesa Para '+ this.customerNumber +' personas, '+ this.displayedDate +', '+ this.selectedHour + 'hrs.',
      type: 'question',
      showCancelButton: false,
      showConfirmButton: false,
    });

    let btn = document.getElementById("btnCreateBookingOk");
    btn.addEventListener("click", (e: Event) => {
      Swal.close();
      let date = moment(this.selectedDate.string + " " + this.selectedHour, 'YYYY-MM-DD HH:mm');
      this.createBooking(date, this.customerNumber, this.store);
    });
    let btn2 = document.getElementById("btnCreateBookingCancel");
    btn2.addEventListener("click", (e: Event) => {
      Swal.close();
    });
  }

  setOpenHours(open, close) {
    let auxArray = [];
    for (let i = open; i <= close; i++) {
      auxArray.push(Number(i));
    }
    this.openedHours = auxArray;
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

  createBooking(date, guestQuantity, store) {
    let loading = this.loadingCtrl.create({
      content: 'Creando reserva...'
    });
    loading.present();
    this.storeProvider.createBookingTransaction(date, guestQuantity, store).then(res => {
      this.generalProvider.getServerTime().then(t => {
        this.bookingProvider.add(this.store, this.selectedDate, this.selectedHour, this.customerNumber,
          '', t, this.userName, this.userPhone, this.userEmail).then((x) => {
            loading.dismiss();
            Swal({
              type: 'success',
              title: 'Tu reserva fue creada exitosamente.',
              showConfirmButton: false,
              timer: 1200
            });
            this.manualForm.reset();
          }, (x) => {
            loading.dismiss();
            Swal({
              type: 'error',
              title: 'Ocurrió un problema con tu reserva',
              showConfirmButton: false,
              timer: 1200
            });
          });
      });
    }, err => {
      loading.dismiss();
      Swal({
        type: 'error',
        title: 'La hora no esta disponible para esa cantidad de personas',
        showConfirmButton: false,
        timer: 1200
      });
    });
  }

  setDisplayedDate() {
    this.displayedDate = moment(this.selectedDate).format("DD [de] MMM");
    this.recalculateAvailableBookings();
  }

  selectHour(hour) {
    if (this.selectedHour == hour) {
      this.selectedHour = null;
    } else {
      this.selectedHour = hour;
    }
    let day = moment(moment(this.selectedDate).add(-1, "months").format('YYYY-MM-DD') + " " + hour, "YYYY-MM-DD HH:mm");
  }

  recalculateAvailableBookings() {
    let loading = this.loadingCtrl.create({
      content: 'Cargando Horarios...'
    });
    this.getHoursFromDataBase();
    loading.present();
    loading.dismiss();
  }

  dismissModal() {
    this.viewCtrl.dismiss();
  }

}
