import { Component } from '@angular/core';
import { NavController, ModalController,ActionSheetController } from 'ionic-angular';
import { ModalBookingPage } from "../modalBooking/modalBooking";
import { BookingProvider } from "../../providers/booking/booking";
import { NotificationBadgesProvider } from "../../providers/notificationBadges/notificationBadges";
import { Bookings } from "../../models/bookings";

/*
  Generated class for the LoginPage page.

  See http://ionicframework.com/docs/v2/components/#navigation for more info on
  Ionic pages and navigation.
*/
@Component({
  selector: 'page-booking',
  templateUrl: 'booking.html',
})
export class BookingPage {
  bookings: Array<Bookings>;

  constructor(public nav: NavController,  public modalCtrl: ModalController, public bookingProvider: BookingProvider,
    public actionSheetCtrl: ActionSheetController, public notificationBadgesProvider: NotificationBadgesProvider) {
    // get data from firebase
    notificationBadgesProvider.removeBookings();
    bookingProvider.all().subscribe(bookings => {
      this.bookings = bookings;
    });
    console.log(this.bookings);
  }

  // show order modal
  viewBooking(booking) {
    let modal = this.modalCtrl.create(ModalBookingPage, {booking: booking});
    modal.present();
  }

  // show options
  showOptions(booking) {
    let actionSheet = this.actionSheetCtrl.create({
      title: 'Opciones',
      buttons: [
        {
          text: 'Borrar Reserva',
          role: 'destructive',
          handler: () => {
            // remove item
            this.bookingProvider.deleteBooking(booking.id);
          }
        }, {
          text: 'Cancelar',
          role: 'cancel',
          handler: () => {
            console.log('Cancel clicked');
          }
        }
      ]
    });
    actionSheet.present();
  }
}
