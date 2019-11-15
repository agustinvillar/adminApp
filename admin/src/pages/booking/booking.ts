import { SettingProvider } from '../../providers/setting/setting';
import { Component } from '@angular/core';
import { ModalController,ActionSheetController, ToastController, Events, NavController, MenuController } from 'ionic-angular';
import { ModalBookingPage } from "../modalBooking/modalBooking";
import { BookingProvider } from "../../providers/booking/booking";
import { Bookings } from "../../models/bookings";
import { NotificationBadgesProvider } from '../../providers/notificationBadges/notificationBadges';
import { mercadoPago } from '../../app/app.module';
import { ModalmanualbookingPage } from '../modalmanualbooking/modalmanualbooking';
import { TableOpeningFamily } from '../../models/tableOpeningFamily';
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
  filteredBookings: Array<Bookings>;
  bookingStateTab: 'Por confirmar' | 'Confirmadas' | 'Canceladas';
  badgeBook: number = 0;
  tableCollectionFamily: Array<TableOpeningFamily>;

  constructor(public modalCtrl: ModalController, public bookingProvider: BookingProvider,
    public actionSheetCtrl: ActionSheetController, public settingProvider : SettingProvider, public toast: ToastController,
    public events:Events, public userProvider:UserProvider, 
    public notificationBadgesProvider: NotificationBadgesProvider, public menu: MenuController) {
    // get data from firebase
    this.bookings = this.bookingProvider.getAllBooks();    
    this.bookingStateTab = 'Por confirmar';
    this.filterBookings();
    this.settingProvider.checkBillingPermission(mercadoPago.store_id);
    
    // this.events.subscribe("updateMyBadges", notifications => {
      //   this.badgeBook = notifications.bookings;
      // });
    let noti = this.notificationBadgesProvider.getNotificationBadges();
    this.badgeNew = noti.bookNew;
    this.badgeConf = noti.bookConf;
    this.badgeCanc = noti.bookCanc;
    
    this.events.subscribe('foundNewBook', bookings => {
      this.bookings = bookings;
      this.filterDeteledBookings();
      this.filterBookings();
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

  filterBookings() {
    switch (this.bookingStateTab) {
      case 'Por confirmar': {
        this.filteredBookings = this.bookings.filter((booking) => {
          return (booking.bookingState === 'creada');
        });
        this.filteredBookings.sort(function(a, b) {
          if (a.createdAt < b.createdAt) { return -1 };
          if (a.createdAt > b.createdAt) { return 1 };
          return 0;
        });
        break;
      }
      case 'Confirmadas': {
        this.filteredBookings = this.bookings.filter((booking) => {
          return (booking.bookingState === 'aceptada');
        });
        this.filteredBookings.sort(function(a, b) {
          if (a.bookingDate < b.bookingDate) { return -1 };
          if (a.bookingDate > b.bookingDate) { return 1 };
          return 0;
        });
        this.notificationBadgesProvider.resetBookings();
        break;
      }
      case 'Canceladas': {
        const canceledStates: Array<string> = ['cancelada', 'eliminada', 'caducada'];
        this.filteredBookings = this.bookings.filter((booking) => {
          return (canceledStates.find(x => x === booking.bookingState));
        });
        this.filteredBookings.sort(function(a, b) {
          if (a.updatedAt < b.updatedAt) { return -1 };
          if (a.updatedAt > b.updatedAt) { return 1 };
          return 0;
        });
        break;
      }
    }
  }

}
