import { Component } from '@angular/core';
import { NavController, ViewController, NavParams, AlertController } from 'ionic-angular';
import { BookingProvider } from "../../providers/booking/booking";
import { Bookings } from "../../models/bookings";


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

  constructor(public nav: NavController, public viewCtrl: ViewController, public navParams: NavParams,
              public alertCtrl: AlertController, public bookingProvider: BookingProvider) {
    this.booking = navParams.get('booking');
  }

  // dismiss modal
  dismiss() {
    this.viewCtrl.dismiss();
  }

  // change status to preparando
  confirmBooking() {
    if (this.bookingTable != null){
      this.bookingProvider.setBookingTable(this.booking.id, this.bookingTable);
      this.bookingProvider.confirmBooking(this.booking.id);
      this.dismiss();
    }
    else
    {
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

  // change status to preparando
  eraseBooking() {
    this.bookingProvider.deleteBooking(this.booking.id);
    this.dismiss();
  }

  // cancel order
  cancel() {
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
            this.bookingProvider.cancelBooking(this.booking.id);
            this.dismiss();
          }
        }
      ]
    });
    alert.present();
  }
}
