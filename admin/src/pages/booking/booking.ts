import { SettingProvider } from '../../providers/setting/setting';
import { Component } from '@angular/core';
import { ModalController,ActionSheetController, ToastController, Events, NavController, MenuController } from 'ionic-angular';
import { ModalBookingPage } from "../modalBooking/modalBooking";
import { BookingProvider } from "../../providers/booking/booking";
import { Bookings } from "../../models/bookings";
import { mercadoPago } from '../../app/app.module';
import { ModalmanualbookingPage } from '../modalmanualbooking/modalmanualbooking';
import { TableOpeningFamily } from '../../models/tableOpeningFamily';
import { RestoActivityPage } from '../restoActivity/restoActivity';
import Recta from 'recta';
import { UserProvider } from '../../providers/user/user';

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
    public events:Events, public userProvider:UserProvider, public menu: MenuController) {
    // get data from firebase
    this.bookings = this.bookingProvider.getAllBooks();
    this.events.subscribe('foundNewBook', bookings => {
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
    if(booking.manualBooking){
      let modal = this.modalCtrl.create(ModalBookingPage, {booking: booking});
      modal.present();
    }
    else{
      this.userProvider.getCustomer(booking.userId).take(1).subscribe( user => {
        if(user.bookingAmount >1){
          if(user.bookingNotAssisted){
            user.bookingShowUpPercent =  100 -(user.bookingNotAssisted * 100 /user.bookingAmount);
          }else{
            user.bookingShowUpPercent = 100;
          }
        }
        let modal = this.modalCtrl.create(ModalBookingPage, {booking: booking, percent: user.bookingShowUpPercent});
        modal.present();
      });
    }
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

  openMenu(){
    this.menu.open();
  }
}
