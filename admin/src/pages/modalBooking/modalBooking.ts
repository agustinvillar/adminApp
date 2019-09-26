import { Component } from '@angular/core';
import { ViewController, NavParams, AlertController } from 'ionic-angular';
import { BookingProvider } from "../../providers/booking/booking";
import { Bookings } from "../../models/bookings";
import { BookingsCalendar } from '../../models/bookingsCalendar';
import * as firebase from 'firebase';
import { AngularFirestore } from 'angularfire2/firestore';
import moment from 'moment';
import { Store } from '../../models/store';
import { StoreProvider } from '../../providers/store/store';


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

  constructor(public afs: AngularFirestore, public viewCtrl: ViewController, public navParams: NavParams,
    public alertCtrl: AlertController, public bookingProvider: BookingProvider, public storeProvider: StoreProvider) {
    this.booking = navParams.get('booking');
    this.manualBooking = this.booking.manualBooking;
    this.store = this.storeProvider.getCurrent();
  }

  // dismiss modal
  dismiss() {
    this.viewCtrl.dismiss();
  }



  // change status to preparando
  confirmBooking() {
    if (this.bookingTable != null) {
      this.bookingProvider.setBookingTable(this.booking.id, this.bookingTable);
      this.bookingProvider.confirmBooking(this.booking.id);
      this.dismiss();
    }
    else {
      let alert = this.alertCtrl.create({
        message: 'Para aceptar la reserva debe asigar una mesa',
        buttons: [
          {
            text: 'OK',
            role: 'cancel',
            handler: () => {

            }
          }
        ]
      });
      alert.present();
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
              booking.bookingState = 'cancelada';
              this.bookingProvider.cancelBooking(this.booking.id);
            }
          });
        });
      })
    } else {
      let alert = this.alertCtrl.create({
        title: 'Restuarante en edicion',
        message: 'Espere un minuto e intente cancelar de nuevo',
        buttons: ['OK']
      });
      return alert.present();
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

    let month = date.month() + 1;
    let alert = this.alertCtrl.create({
      message: 'Seguro de canelar la reserva?',
      buttons: [
        {
          text: 'No',
          role: 'cancel',
          handler: () => {

          }
        },
        {
          text: 'Si',
          handler: () => {
            this.bookingProvider.getBookingCalendarForDay(this.booking.store.id, day, month, this.booking.guestQuantity).take(1).subscribe(res => {
              if (res && res[0]) {
                this.cancelBookingTransaction(this.booking);
              }
            });
            this.dismiss();
          }
        }
      ]
    });
    alert.present();
  }
}
