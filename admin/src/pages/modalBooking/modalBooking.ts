import { Component } from '@angular/core';
import { ViewController, NavParams, ToastController} from 'ionic-angular';
import { BookingProvider } from "../../providers/booking/booking";
import { Bookings } from "../../models/bookings";
import { BookingsCalendar } from '../../models/bookingsCalendar';
import * as firebase from 'firebase';
import { AngularFirestore } from 'angularfire2/firestore';
import moment from 'moment';
import { Store } from '../../models/store';
import { StoreProvider } from '../../providers/store/store';
import Swal from 'sweetalert2';
import { GeneralProvider } from '../../providers/API/general/general';
import * as Enums from '../../app/enums';
import { Events } from 'ionic-angular';

/*
 Generated class for the LoginPage page.

 See http://ionicframework.com/docs/v2/components/#navigation for more info on
 Ionic pages and navigation.
 */
@Component({
  selector: 'page-modalBooking',
  templateUrl: 'modalBooking.html',
})
export class ModalBookingPage {
  booking: Bookings;
  bookingTable: any;
  manualBooking: boolean;
  store: Store;
  percent: number;

  constructor(public afs: AngularFirestore, public viewCtrl: ViewController, public navParams: NavParams,
    public bookingProvider: BookingProvider, public storeProvider: StoreProvider, public toast: ToastController,
    public generalProvider:GeneralProvider, public events: Events) {
    this.booking = navParams.get('booking');
    this.percent = navParams.get('percent');
    this.manualBooking = this.booking.manualBooking;
    this.store = this.storeProvider.getCurrent();
  }

  // dismiss modal
  dismiss() {
    this.viewCtrl.dismiss();
  }



  // change status to preparando
  confirmBooking() {
    this.dismiss();
    if (this.bookingTable != null) {
    if(this.bookingTable <= 0){
      Swal({
        type: 'info',
        title: 'Error',
        html: 'Para poder aceptar la reserva se debe asignar una mesa correcta' + 
        '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsAccept" type="button" role="button"" class="customSwalBtnRed">' + 'Aceptar' + '</button>',
        showCancelButton: false,
        showConfirmButton: false,
      });
      let btn3 = document.getElementById("btnGiveOptionsAccept");
      btn3.addEventListener("click", (e: Event) => {
        Swal.close();
      });
    }
    else{
      this.generalProvider.getServerIncremental().then(time => {
        this.bookingProvider.confirmBooking(this.booking.id, this.bookingTable, time);
        this.dismiss();
      });
    }
  }
  else{
      Swal({
        type: 'info',
        title: 'Error',
        html: 'Para aceptar la reserva debe asignar una mesa' +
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


  cancelBookingTransaction(booking) {
    let date = moment(booking.bookingDate, "YYYY-MM-DD HH:mm");
    let day = date.date();
    let month = date.month() + 1;
    if (!this.store.isEditing) {
      this.storeProvider.get(booking.store.id).take(1).subscribe(store => {
        this.bookingProvider.getBookingCalendarForDay(store.id, day, month, booking.guestQuantity).take(1).subscribe(cal => {
            this.bookingProvider.getNextDayCalendar(cal[0]).take(1).subscribe(cal2 => {
              if (this.bookingProvider.getIfTimeFits(store, booking.bookingHour, cal[0], cal2[0], false, false)) {
                if (this.bookingProvider.getTimeFitsSplit()) {
                  let miss = this.bookingProvider.getMissing();
                  this.bookingProvider.bookingTransactionSingle(store, booking.bookingHour, cal[0].id, cal[0], cal2[0], false, false);
                  this.bookingProvider.bookingTransactionSingle(store, booking.bookingHour, cal2[0].id, cal[0], cal2[0], miss, false);
                } else {
                  this.bookingProvider.bookingTransactionSingle(store, booking.bookingHour, cal[0].id, cal[0], false, false, false);
                }
                booking.bookingState = Enums.bookingStatus.Cancelada;
                this.bookingProvider.freeTableTransaction(date,booking.tableNumber,store);
                this.bookingProvider.cancelBooking(this.booking.id).then(() => {
                  this.events.publish("bookManualCancel", booking);
                });
              }
            });
        });
      })
    } else {
      Swal({
        type: 'info',
        title: 'Restaurante en edición',
        html: 'Espere un minuto e intente cancelar de nuevo' +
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

  // change status to preparando
  eraseBooking() {
    this.bookingProvider.deleteBooking(this.booking.id);
    this.dismiss();
  }

  // cancel order
  cancel() {
      let date = moment(this.booking.bookingDate);
      let day = date.date();
      let timenow = moment(moment.now()).format('YYYY-MM-DD HH:mm:ss');
      let a = moment(this.booking.bookingDate,'YYYY-MM-DD').format('YYYY-MM-DD') + ' ' + moment(this.booking.bookingHour, 'HH:mm:ss').format('HH:mm:ss');
      let ahour = moment(a, 'YYYY-MM-DD HH:mm:ss').format('YYYY-MM-DD HH:mm:ss')
      let dif = moment(ahour).diff(timenow, 'hours');
      let month = date.month() + 1;
      Swal({
        type: 'info',
        title: 'Alerta',
        html: '¿Seguro que quiere cancelar la reserva?' +
        '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsAccept" type="button" role="button"" class="customSwalBtnRed">' + 'Aceptar' + '</button>' +
        '<br><div class="swalButtonContainer"><button id="btnGiveOptionsCancel" type="button" role="button"" class="customSwalBtnGreen">' + 'Cancelar' + '</button>',
      showCancelButton: false,
      showConfirmButton: false,
    });
    let btn = document.getElementById("btnGiveOptionsAccept");
    btn.addEventListener("click", (e: Event) => {
      if(this.booking.bookingState == "aceptada"){
      if(dif > 24){
        this.bookingProvider.getBookingCalendarForDay(this.booking.store.id, day, month, this.booking.guestQuantity).take(1).subscribe(res => {
          if (res && res[0]) {
          this.cancelBookingTransaction(this.booking);
          }
          Swal.close();  
        });
      }
      else{
        Swal({
          title: 'No puede cancelar una reserva que se encuentre a menos de 24 horas de la hora de la misma',
          type: 'error',
          showCloseButton: true,
        });
      }
    }
    else{
      this.bookingProvider.getBookingCalendarForDay(this.booking.store.id, day, month, this.booking.guestQuantity).take(1).subscribe(res => {
        if (res && res[0]) {
        this.cancelBookingTransaction(this.booking);
        }
        Swal.close();  
      });
    }
  });
    let btn2 = document.getElementById("btnGiveOptionsCancel");
    btn2.addEventListener("click", (e: Event) => {
      Swal.close();
    });
  }
}
