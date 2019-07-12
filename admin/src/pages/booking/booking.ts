import { Component } from '@angular/core';
import { ModalController,ActionSheetController } from 'ionic-angular';
import { ModalBookingPage } from "../modalBooking/modalBooking";
import { BookingProvider } from "../../providers/booking/booking";
import { NotificationBadgesProvider } from "../../providers/notificationBadges/notificationBadges";
import { Bookings } from "../../models/bookings";


@Component({
  selector: 'page-booking',
  templateUrl: 'booking.html',
})
export class BookingPage {
  bookings: Array<Bookings>;

  constructor(public modalCtrl: ModalController, public bookingProvider: BookingProvider,
    public actionSheetCtrl: ActionSheetController, public notificationBadgesProvider: NotificationBadgesProvider) {

    // get data from firebase
    notificationBadgesProvider.removeBookings();
    bookingProvider.all().subscribe(bookings => {
      this.bookings = bookings;
      this.filterDeteledBookings();
    });
  }

  filterDeteledBookings(){
    if (this.bookings != null){
     this.bookings = this.bookings.filter((book) => {
      return book.bookingState != "eliminada";
    });
    }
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
