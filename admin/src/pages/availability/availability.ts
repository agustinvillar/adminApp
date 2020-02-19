import { Component } from '@angular/core';
import { ToastController, LoadingController, ModalController, Events, MenuController } from 'ionic-angular';
import { Store } from '../../models/store';
import { StoreProvider } from '../../providers/store/store';
import { CalendarComponentOptions } from 'ion2-calendar'
import { BookingProvider } from '../../providers/booking/booking';
import moment from 'moment';
import { ModalreasonsPage } from '../modalreasons/modalreasons';
import Swal from 'sweetalert2';
import { UserProvider } from '../../providers/user/user';
import { CommonCodeProvider } from '../../providers/common-code/common-code';
import { ScreenOrientation } from '@ionic-native/screen-orientation'
/*
  Generated class for the LoginPage page.

  See http://ionicframework.com/docs/v2/components/#navigation for more info on
  Ionic pages and navigation.
*/
@Component({
  selector: 'page-availability',
  templateUrl: 'availability.html',
})
export class AvailabilityPage {
  resto: Store;
  allBadges: any;
  dateMulti: string[];
  dateMultiInitial: string[];
  type: 'string'; // 'string' | 'js-date' | 'moment' | 'time' | 'object'
  optionsMulti: CalendarComponentOptions = {
    pickMode: 'multi',
    weekdays: ['D', 'L', 'M', 'M', 'J', 'V', 'S'],
    showMonthPicker: false,
    from: new Date()
  };
  pinMenu: boolean;

  constructor(public storeProvider: StoreProvider,
    public toastCtrl: ToastController, public modalCtrl: ModalController,
    public bookingProvider: BookingProvider,
    public events: Events, public loadingCtrl: LoadingController, private userProvider: UserProvider,
    public menu: MenuController, public commonCodeProvider: CommonCodeProvider, private orientation: ScreenOrientation) {
      orientation.lock(orientation.ORIENTATIONS.PORTRAIT);
      this.events.subscribe('badges', (allbadges)=>{
        this.allBadges = allbadges;
      });
    // get data from firebase

    this.events.subscribe("pinUnPin", value => {
      this.pinMenu = value;
    });
    moment.locale('es-ES', {
      monthsShort: 'Ene_Feb_Mar_Abr_Mar_Jun_Jul_Ago_Set_Oct_Nov_Dic'.split('_')
    });
    this.pinMenu = this.userProvider.getPinUnPin();
    this.resto = this.storeProvider.getCurrent();
    this.storeProvider.get(this.resto.id).subscribe(res => {
      this.resto = res;
      // this.storeProvider.calculateOpenDays(this.resto).then(result => {

      //   let daysMulti: any = result;
      //   this.dateMulti = daysMulti;
      //   this.dateMultiInitial = daysMulti;
      // });
      if (this.resto.availability == undefined) {
        this.resto.availability = true;
      }
    });
    // let today = moment();
    // let currentYear = today.year();
    // let currentMonth = today.month() + 1;
    // let nextMonth = currentMonth + 1;
    // if (currentMonth == 12) {
    //   nextMonth = 1;
    //   currentYear++;
    // }
    // let firstDayNextmonth = moment(currentYear + "-" + nextMonth + "-" + 1, 'YYYY-MM-DD');
    // let lastDayOfNextMonth = firstDayNextmonth.add(1, 'months').date(1).subtract('days', 1);
    // this.optionsMulti.to = new Date(lastDayOfNextMonth.format("YYYY-MM-DD"));
    // this.settingProvider.checkBillingPermission(mercadoPago.store_id);
  }


  saveCalendar() {
    let toast = this.toastCtrl.create({
      message: 'Cambios Guardados!',
      duration: 3000,
      position: 'middle'
    });
    if (!this.resto.availability) {
      let modal = this.modalCtrl.create(ModalreasonsPage, { source: 'calendar' });
      modal.onDidDismiss(reasons => {
        if(reasons){
          Swal({
            type: 'info',
            title: 'Atencion!',
            html: 'Cerrar el restaurante por esta opcion cancela reservas para el dia actual y muestra cerrado el restaurante en la app. ¿Esta seguro de que quiere realizar esta accion?' +
              '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsCancel" type="button" role="button"" class="customSwalBtnRed roundedButton">' + 'Cancelar' + '</button>' +
              '<button id="btnGiveOptionsOk" type="button" role="button" class="customSwalBtnGreen roundedButton">' + 'Guardar calendario' + '</button><br></div>',
            showCancelButton: false,
            showConfirmButton: false,
          });
          let btn = document.getElementById("btnGiveOptionsOk");
          btn.addEventListener("click", (e: Event) => {
            // this.evaluateDates(res);
            this.storeProvider.update(this.resto).then(res => {
              this.storeProvider.checkIfBookingsAreStillValid(this.resto, reasons).then(finished => {
                this.storeProvider.setStoreEditing(this.resto.id, false);
                Swal.close();
                toast.present();
              });
            })
          });
          let btn2 = document.getElementById("btnGiveOptionsCancel");
          btn2.addEventListener("click", (e: Event) => {
            Swal.close();
          });
        }
      });
      modal.present();
    } else {
      this.storeProvider.update(this.resto).then(res => {
        this.storeProvider.setStoreEditing(this.resto.id, false);
        Swal.close();
        toast.present();
      });
    }
  }

  evaluateDateArrays() {
    let newCustomDates = [];
    let flag = false;
    let initialRun = true;
    if (this.dateMultiInitial && this.dateMultiInitial.length > 0) {
      for (let day of this.dateMultiInitial) {
        flag = false;
        for (let date of this.dateMulti) {
          if (moment(date).format("YYYY-MM-DD") == day) {
            flag = true;
          }
          if (initialRun) {
            newCustomDates.push({
              date: moment(date).format("YYYY-MM-DD"),
              state: false,
            })
          }
        }
        initialRun = false;
        if (!flag) {
          newCustomDates.push({
            date: moment(day).format("YYYY-MM-DD"),
            state: true,
          })
        }
      }
    } else {
      for (let date of this.dateMulti) {
        if (initialRun) {
          newCustomDates.push({
            date: moment(date).format("YYYY-MM-DD"),
            state: false,
          })
        }
      }
    }
    this.resto.customDates = newCustomDates;
    this.storeProvider.updateCustomDates(this.resto);
  }

  evaluateDates(reasons) {
    if (this.dateMulti) {
      Swal({
        type: 'info',
        title: 'Atencion!',
        html: 'Cambiar el calendario impacta en las reservas, de proseguir puede que se cancelen reservas si las mismas ya no quedan comprendidas en el nuevo calendario ' +
          '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsCancel" type="button" role="button"" class="customSwalBtnRed roundedButton">' + 'Cancelar' + '</button>' +
          '<button id="btnGiveOptionsOk" type="button" role="button" class="customSwalBtnGreen roundedButton">' + 'Guardar calendario' + '</button><br></div>',
        showCancelButton: false,
        showConfirmButton: false,
      });
      let btn = document.getElementById("btnGiveOptionsOk");
      btn.addEventListener("click", (e: Event) => {
        Swal.close();
        this.resto.customDates = this.resto.customDates.filter(date => {
          return date.state;
        });
        this.resto.customDates = this.commonCodeProvider.concatArray(this.resto.customDates, this.evaluateDateArrays());
        let loading = this.loadingCtrl.create({
          content: 'Actualizando restaurante por favor no cierre esta ventana ...'
        });
        let day;
        this.resto.intervalsArray = [];

        this.resto.intervalsArray = [];
        for (let i = 0; i < this.resto.daysSchedule.length; i++) {
          day = this.resto.daysSchedule[i];
          if (!day.disableBookings) {
            if (!this.resto.intervalsArray[i] || !this.resto.intervalsArray[i].day) {
              this.resto.intervalsArray[i] = { day: [] };
            }
            let res: any = this.bookingProvider.calculateIntervals(this.resto, day, this.resto.intervalsArray[i].day);
            if (res && typeof res != "string" && res.today) {
              if (res.tomorrow) {
                this.resto.intervalsArray[i + 1] = { day: res.tomorrow };
              }
              this.resto.intervalsArray[i] = { day: res.today };
              this.storeProvider.update(this.resto).then(res => {
                loading.present();
                this.storeProvider.checkIfBookingsAreStillValid(this.resto, reasons).then(finished => {
                  loading.dismiss();
                  let toast = this.toastCtrl.create({
                    message: 'Cambios Guardados!',
                    duration: 3000,
                    position: 'middle'
                  });
                  toast.present();
                  this.storeProvider.setStoreEditing(this.resto.id, false);
                });
              })
            }
          }
        }
      });
      let btn2 = document.getElementById("btnGiveOptionsCancel");
      btn2.addEventListener("click", (e: Event) => {
        Swal.close();
      });
    }
  }

  openMenu() {
    this.menu.open();
  }
}
