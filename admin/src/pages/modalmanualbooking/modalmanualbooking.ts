import { Component } from '@angular/core';
import { NavController, NavParams, LoadingController, ModalController, ViewController } from 'ionic-angular';
import { BookingProvider } from '../../providers/booking/booking';
import { CommonCodeProvider } from '../../providers/common-code/common-code';
import moment from 'moment';
import { CalendarModal, CalendarModalOptions, DayConfig, CalendarResult } from "ion2-calendar";
import Swal from 'sweetalert2';
import { BookingsCalendar } from '../../models/bookingsCalendar';
import * as firebase from 'firebase';
import { Store } from '../../models/store';
import { StoreProvider } from '../../providers/store/store';
import { AngularFirestore } from 'angularfire2/firestore';
import { FormGroup, FormControl, Validators, FormBuilder } from '@angular/forms';
import { ClosedDay } from '../../models/closedDay';
import { GeneralProvider } from '../../providers/API/general/general';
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
  userId: string = '';
  userPhone: string = '';
  userEmail: string = '';
  myForm: FormGroup;
  selectedDate: any;
  displayedDate: any;
  selectedTime: any;
  selectedCalendarRef: BookingsCalendar;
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
    public commonCodeProvider: CommonCodeProvider, public storeProvider: StoreProvider, public afs: AngularFirestore,
    public viewCtrl: ViewController, public formBuilder: FormBuilder, private generalProvider: GeneralProvider) {
    this.store = storeProvider.getCurrent();
    this.generalProvider.getServerTime().then(time => {
      let now = moment(time, 'YYYY-MM-DD HH:mm');
      let currentTime = moment(now.format(), moment.ISO_8601).format("HH:mm");
      this.myDate = currentTime;
      let canIopen = this.commonCodeProvider.checkifCurrentTimeIsBeforeRestaurantMarginTime(this.store);
      this.isOpen = this.storeIsOpen(this.store.open, this.store.closes,time) && canIopen;
      if (this.store.secondShift) {
        this.isOpen = (this.isOpen || this.storeIsOpen(this.store.secondOpen, this.store.secondCloses,time)) && canIopen;
      }
      // this.selectedDate = moment(now.format(), moment.ISO_8601).format("MM-DD-YYYY");
      this.displayedDate = "";
      this.selectedDate = null;
      this.bookingListFlag = false;
      /*     this.selectedDate = moment(now.format(), moment.ISO_8601).format("YYYY-MM-DD");
          this.displayedDate = moment(this.selectedDate).format("DD [de] MMM"); */
      this.bookingHours = ['20:00', '20:15', '20:30', '20:45', '21:00', '21:45', '22:00', '22:15'];

      let _daysConfig: DayConfig[] = [];
      let today = now;
      let currentYear = today.year();
      let currentMonth = today.month() + 1;
      let nextMonth = currentMonth + 1;
      let firstDayNextmonth = moment(currentYear + "-" + nextMonth + "-" + 1);
      this.nextMonth = (firstDayNextmonth.add(1, 'months').date(1).subtract('days', 1)).format("YYYY-MM-DD");


      this.manualForm = formBuilder.group({
        userId: new FormControl(this.userId, Validators.compose([Validators.required, Validators.minLength(4), Validators.maxLength(50), Validators.pattern('^[a-zA-Z]+$')])),
        userPhone: new FormControl(this.userPhone, Validators.compose([Validators.required, Validators.minLength(7), Validators.maxLength(9), Validators.pattern('^[0-9]+$')])),
        userEmail: new FormControl(this.userEmail, Validators.compose([Validators.pattern(/^(([^<>()\[\]\\.,;:\s@"]+(\.[^<>()\[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/)]))
      })
    });
  }

  validateForm() {
    let controls = this.manualForm.controls;
    if (this.manualForm.valid) {
      this.userId = controls.userId.value;
      this.userPhone = controls.userPhone.value;
      this.userEmail = controls.userEmail.value;
    }
    else if (!controls.userId.valid)
      throw 'Nombre de Cliente no Valido';
    else if (!controls.userPhone.valid)
      throw 'Telefono no Valido';
    else if (!controls.userEmail.valid)
      throw 'Email no valido';
  }

  storeIsOpen(open, close, time) {
    if (this.store.open24Hours) {
      this.isOpen = true;
      this.openText = "24 horas";
    } else {
      if (this.store.secondShift) {
        this.openText = this.store.open + "h a " + this.store.closes + "h y de " + this.store.secondOpen + "h a " + this.store.secondCloses + "h";
      } else {
        this.openText = this.store.open + "h a " + this.store.closes + "h";
      }
    }
    return this.commonCodeProvider.storeIsOpen(open, close, this.store, time);
  }

  generateDaysArrayForMonth(currentYear, currentMonth, monthLength, closedDays: Array<ClosedDay>, startDay) {
    let flag = true;

    for (var i = startDay; i <= monthLength; i++) {
      let date = moment(currentYear + "-" + currentMonth + "-" + i + '08:00', 'YYYY-MM-DD HH:mm').toDate();
      if (closedDays && closedDays.length > 0) {
        for (let day of closedDays) {
          if (moment(date).format("YYYY-MM-DD") == moment(day.day).format("YYYY-MM-DD")) {
            flag = false;
            this._daysConfig.push({
              date: date,
              disable: true
            })
          }
        }
        if (flag) {
          this._daysConfig.push({
            date: date,
            disable: false
          })
        }
        flag = true;
      } else {
        this._daysConfig.push({
          date: date,
          disable: false
        })
      }
    }
    if (!this.store.availability) {
      this.generalProvider.getServerTime().then(time => {
        this._daysConfig.push({
          date: new Date(moment(time, 'YYYY-MM-DD HH:mm').format()),
          disable: true
        })
      });
    }
  }
  calculateOpenDays(store: Store) {
    this.generalProvider.getServerTime().then(time => {
      let today = moment(time, 'YYYY-MM-DD HH:mm');
      let todayNum = today.date();
      let daysLength = today.daysInMonth();
      if (!store.softIntegration) {
        todayNum++;
      }
      let currentYear = today.year();
      let currentMonth = today.month() + 1;
      let nextMonth = currentMonth + 1;
      this._daysConfig = [];

      let firstDayNextmonth = moment(currentYear + "-" + nextMonth + "-" + 1, 'YYYY-MM-DD');
      let daysLengthNextMonth = firstDayNextmonth.daysInMonth();
      if (todayNum <= daysLength) {
        this.generateDaysArrayForMonth(currentYear, currentMonth, daysLength, store.closedDays, todayNum);
      }
      if (currentMonth == 12) {
        nextMonth = 1;
        currentYear++;
      }
      this.generateDaysArrayForMonth(currentYear, nextMonth, daysLengthNextMonth, store.closedDays, 1);
    });
  }
  openCalendar() {
    this.calculateOpenDays(this.store);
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

    myCalendar.onDidDismiss((date: CalendarResult, type: string) => {
      if (date) {
        this.selectedDate = date;
        let removeMonth = moment(this.selectedDate).subtract(1, 'months');
        this.displayedDate = moment(removeMonth).format("DD [de] MMM");
        this.getHoursFromDataBase();

      } else {
        this.selectedDate = null;
        this.displayedDate = "";
        this.bookingListFlag = false;
        this.hourText = "Seleccione un día para ver horarios";
      }

    });
  }

  getHoursFromDataBase() {
    this.generalProvider.getServerTime().then(time => {
      let date = moment(this.selectedDate);
      let day = date.date();
      let month = date.month();
      let today = moment(time, 'YYYY-MM-DD HH:mm');
      let now = moment(today, "HH:mm");
      let closeHour;
      if (this.store.open24Hours) {
        closeHour = false;
      } else {
        if (this.store.secondShift) {
          closeHour = moment(this.store.secondCloses);
        } else {
          closeHour = moment(this.store.closes);
        }
      }
      let todayDay = today.date();
      let todayMonth = today.month() + 1;
      let flag = todayDay == day && todayMonth == month;

      this.bookingProvider.getBookingCalendarForDay(this.store.id, day, month, this.customerNumber).take(1).subscribe(res => {
        this.selectedCalendarRef = res[0];
        this.bookingHours = [];

        if (res && res.length > 0) {
          this.bookingListFlag = true;

          for (let i = 0; i < this.selectedCalendarRef.intervals.length; i++) {
            if (this.selectedCalendarRef.intervals[i].qty > 0) {
              if (flag) {
                let hour = moment(this.selectedCalendarRef.intervals[i].time, "HH:mm");
                if (hour.diff(now, "minutes") > 60 && (!closeHour || (closeHour.diff(hour, "minutes") < this.store.stay && closeHour.diff(hour, "minutes") < this.store.openTableMargin))) {
                  this.bookingHours.push({
                    index: i,
                    hour: this.selectedCalendarRef.intervals[i].time
                  });
                }
              } else {
                this.bookingHours.push({
                  index: i,
                  hour: this.selectedCalendarRef.intervals[i].time
                });
              }
            }
          }
          this.bookingProvider.getBookingCalendarById(this.selectedCalendarRef.id).take(1).subscribe(cal => {
            this.bookingProvider.getNextDayCalendar(cal,time).take(1).subscribe(cal2 => {
              this.bookingHours = this.bookingHours.filter(e => {
                return this.bookingProvider.getIfTimeFits(this.store, e.hour, res[0], cal2[0], false, true);
              });
              if (this.bookingHours.length == 0) {
                this.bookingListFlag = false;
                this.hourText = "Lo sentimos, el restaurante no tiene horarios disponibles para el día seleccionado."
              }
            });
          });
        } else {
          if (this.selectedDate == null) {
            this.bookingListFlag = false;
            this.hourText = "Seleccione un día para ver horarios";
          } else {
            this.bookingListFlag = false;
            this.hourText = "Lo sentimos, el restaurante no tiene horarios disponibles para el día seleccionado.";
          }
        }
      });
    });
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
    if (this.selectedDate == null) {
      Swal({
        type: 'info',
        title: 'Día',
        html: 'Elija un día por favor.' +
          '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsAccept" type="button" role="button"" class="customSwalBtnRed">' + 'Aceptar' + '</button>',
        showCancelButton: false,
        showConfirmButton: false,
      });
      let btn3 = document.getElementById("btnGiveOptionsAccept");
      btn3.addEventListener("click", (e: Event) => {
        Swal.close();
      });
    }
    if (this.selectedHour == '') {
      Swal({
        type: 'info',
        title: 'Horario',
        html: 'Seleccione un horario por favor.' +
          '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsAccept" type="button" role="button"" class="customSwalBtnRed">' + 'Aceptar' + '</button>',
        showCancelButton: false,
        showConfirmButton: false,
      });
      let btn3 = document.getElementById("btnGiveOptionsAccept");
      btn3.addEventListener("click", (e: Event) => {
        Swal.close();
      });
    }
    if (this.manualForm.valid) {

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
        this.manualForm.reset();
        this.createBookingTransaction(this.store, this.selectedHour);
      });
      let btn2 = document.getElementById("btnCreateBookingCancel");
      btn2.addEventListener("click", (e: Event) => {
        Swal.close();
      });
    }
    else {
      let controls = this.manualForm.controls;
      if (!controls.userId.valid) {
        Swal({
          type: 'info',
          title: 'Nombre del Usuario no valido',
          html: 'Por favor, ingrese un nombre de usuario válido' +
            '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsAccept" type="button" role="button"" class="customSwalBtnRed">' + 'Aceptar' + '</button>',
          showCancelButton: false,
          showConfirmButton: false,
        });
        let btn3 = document.getElementById("btnGiveOptionsAccept");
        btn3.addEventListener("click", (e: Event) => {
          Swal.close();
        });
      }
      else if (!controls.userPhone.valid) {
        Swal({
          type: 'info',
          title: 'Teléfono no válido',
          html: 'Por favor, ingrese un teléfono válido' +
            '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsAccept" type="button" role="button"" class="customSwalBtnRed">' + 'Aceptar' + '</button>',
          showCancelButton: false,
          showConfirmButton: false,
        });
        let btn3 = document.getElementById("btnGiveOptionsAccept");
        btn3.addEventListener("click", (e: Event) => {
          Swal.close();
        });
      }
      else if (!controls.userEmail.valid) {
        Swal({
          type: 'info',
          title: 'Email no válido',
          html: 'Por favor, ingrese un email válido' +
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
  }

  setOpenHours(open, close) {
    let auxArray = [];
    for (let i = open; i <= close; i++) {
      auxArray.push(Number(i));
    }
    this.openedHours = auxArray;
    console.log(this.openedHours);
  }


  createBookingTransaction(store: Store, time) {
    // running the transaction
    this.bookingProvider.getBookingCalendarById(this.selectedCalendarRef.id).take(1).subscribe(cal => {
      this.bookingProvider.getNextDayCalendar(cal,time).take(1).subscribe(cal2 => {
        if (this.bookingProvider.getIfTimeFits(store, time, cal, cal2[0], false, true)) {
          if (this.bookingProvider.getTimeFitsSplit()) {
            this.bookingProvider.bookingTransactionSingle(store, time, this.selectedCalendarRef.id, cal, cal2[0], false, true).then(res => {
              let miss = this.bookingProvider.getMissing();
              this.bookingProvider.bookingTransactionSingle(store, time, cal2[0].id, cal, cal2[0], miss, true).then(res => {
                this.bookingProvider.add(this.store, this.selectedDate, this.selectedHour, this.customerNumber,
                  '', true, this.userPhone, this.userEmail).then((x) => {
                    Swal({
                      type: 'success',
                      title: 'Tu reserva fue creada exitosamente.',
                      showConfirmButton: false,
                      timer: 1200
                    });
                  });
              },
                err => {
                  //HACER ROLLBACK
                  this.bookingProvider.bookingTransactionSingle(store, time, this.selectedCalendarRef.id, cal, cal2[0], false, false);
                  if (err == "reservado") {
                    Swal({
                      type: 'error',
                      title: 'Lo sentimos, el horario ya fue reservado o es muy proximo a otra reserva',
                      showConfirmButton: false,
                      timer: 1200
                    });
                  }
                  console.error(err)
                });
            },
              err => {
                if (err == "reservado") {
                  Swal({
                    type: 'error',
                    title: 'Lo sentimos, el horario ya fue reservado o es muy proximo a otra reserva',
                    showConfirmButton: false,
                    timer: 1200
                  });
                }
                console.error(err)
              }
            );
          } else {
            this.bookingProvider.bookingTransactionSingle(store, time, this.selectedCalendarRef.id, cal, cal2[0], false, true).then(res => {
              this.bookingProvider.add(this.store, this.selectedDate, this.selectedHour, this.customerNumber,
                '', true, this.userPhone, this.userEmail).then((x) => {
                  Swal({
                    type: 'success',
                    title: 'Tu reserva fue creada exitosamente.',
                    showConfirmButton: false,
                    timer: 1200
                  });
                }, (x) => {
                  Swal({
                    type: 'error',
                    title: 'Ocurrió un problema con tu reserva',
                    showConfirmButton: false,
                    timer: 1200
                  });
                });
            },
              err => {
                if (err == "reservado") {
                  Swal({
                    type: 'error',
                    title: 'Lo sentimos, el horario ya fue reservado o es muy proximo a otra reserva',
                    showConfirmButton: false,
                    timer: 1200
                  });
                }
                console.error(err)
              }
            );
          }
        } else {
          Swal({
            type: 'error',
            title: 'Lo sentimos, el horario ya fue reservado o es muy proximo a otra reserva',
            showConfirmButton: false,
            timer: 1200
          });
        }
      });
    });
  }

  setDisplayedDate() {
    this.displayedDate = moment(this.selectedDate).format("DD [de] MMM");
    this.recalculateAvailableBookings();
  }

  bookingHourisValid(open, close, selected) {
    let beginningTime = moment(open, "HH:mm");
    let endTime = moment(close, "HH:mm");
    let currentTime = moment(selected, "HH:mm");

    let splittedCurrentTime = selected.split(':')[0];
    let splitedEndTime = close.split(':')[0];

    if (Number(splitedEndTime) < 6) {
      if (Number(splittedCurrentTime) > 6) {
        return (beginningTime.isBefore(currentTime));
      }
      else {
        return currentTime.isBefore(endTime);
      }
    }
    else {
      return (beginningTime.isBefore(currentTime) && currentTime.isBefore(endTime));
    }
  }

  selectHour(hour) {
    if (this.selectedHour == hour) {
      this.selectedHour = null;
    } else {
      this.selectedHour = hour;
    }

  }

  recalculateAvailableBookings() {
    let loading = this.loadingCtrl.create({
      content: 'Cargando Horarios...'
    });
    loading.present();


    loading.dismiss();
  }
  dismissModal() {
    this.viewCtrl.dismiss();
  }

}
