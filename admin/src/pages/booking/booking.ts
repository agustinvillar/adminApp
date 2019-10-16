import { SettingProvider } from './../../providers/setting/setting';
import { Component } from '@angular/core';
import { ModalController,ActionSheetController, ToastController, Events, NavController } from 'ionic-angular';
import { ModalBookingPage } from "../modalBooking/modalBooking";
import { BookingProvider } from "../../providers/booking/booking";
import { Bookings } from "../../models/bookings";
import { mercadoPago } from '../../app/app.module';
import { ModalmanualbookingPage } from '../modalmanualbooking/modalmanualbooking';
import { TableOpeningFamily } from '../../models/tableOpeningFamily';
import { RestoActivityPage } from '../restoActivity/restoActivity';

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
  tableCollectionFamily: Array<TableOpeningFamily>;

  constructor(public modalCtrl: ModalController, public bookingProvider: BookingProvider,
    public actionSheetCtrl: ActionSheetController, public settingProvider : SettingProvider, public toast: ToastController,
    public events: Events, public nav: NavController) {
      // get data from firebase
    bookingProvider.all().subscribe(bookings => {
      this.bookings = bookings;
      this.filterDeteledBookings();
    });
    this.settingProvider.checkBillingPermission(mercadoPago.store_id);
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

  viewManualBooking(booking){
    let modal2 = this.modalCtrl.create(ModalmanualbookingPage, {booking: booking}, {cssClass: 'custom-modal'});
    modal2.present();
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
