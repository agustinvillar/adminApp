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
import * as Enums from '../../app/enums';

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
  badgeNew: number = 0;
  badgeConf: number = 0;
  badgeCanc: number = 0;
  tableCollectionFamily: Array<TableOpeningFamily>;
  pinMenu:boolean;

  constructor(public modalCtrl: ModalController, public bookingProvider: BookingProvider,
    public actionSheetCtrl: ActionSheetController, public settingProvider : SettingProvider, public toast: ToastController,
    public events:Events, public userProvider:UserProvider, 
    public notificationBadgesProvider: NotificationBadgesProvider, public menu: MenuController) {
    // get data from firebase
    this.pinMenu = this.userProvider.getPinUnPin();
    this.events.subscribe("pinUnPin", value => {
      this.pinMenu = value;
    });
    this.bookings = this.bookingProvider.getAllBooks();    
    this.bookingStateTab = 'Por confirmar';
    this.filterBookings();
    this.settingProvider.checkBillingPermission(mercadoPago.store_id);
    
    let noti = this.notificationBadgesProvider.getNotificationBadges();
    this.badgeNew = noti.bookNew;
    this.badgeConf = noti.bookConf;
    this.badgeCanc = noti.bookCanc;
  }
  
  ngOnInit() {
    this.events.subscribe("bookNewUpdate", res => {
      this.badgeNew = res;
    });
    this.events.subscribe("bookConfUpdate", res => {
      this.badgeConf = res;
    });
    this.events.subscribe("bookCancUpdate", res => {
      this.badgeCanc = res;
    });
    this.events.subscribe("bookManualCancel", res => {
      this.filteredBookings = this.filteredBookings.filter(booking => {
        return (booking.id !== res.id);
      });
    });
    
    this.events.subscribe('foundNewBook', bookings => {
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
    let modalOpened = true;
    let modal2 = this.modalCtrl.create(ModalmanualbookingPage, {booking: booking}, {cssClass: 'custom-modal', enableBackdropDismiss: true});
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
        this.filteredBookings = this.bookings.filter(booking => {
          return (booking.bookingState === Enums.bookingStatus.Creada);
        }).sort(function(a, b) {
          if (a.createdAt < b.createdAt) { return -1 };
          if (a.createdAt > b.createdAt) { return 1 };
          return 0;
        });
        this.notificationBadgesProvider.resetBadge('bookNew');
        this.badgeNew = 0;
        break;
      }
      case 'Confirmadas': {
        this.filteredBookings = this.bookings.filter(booking => {
          return (booking.bookingState === Enums.bookingStatus.Aceptada);
        }).sort(function(a, b) {
          if (a.bookingDate < b.bookingDate) { return -1 };
          if (a.bookingDate > b.bookingDate) { return 1 };
          return 0;
        });
        this.notificationBadgesProvider.resetBadge('bookConf');
        this.badgeConf = 0;
        break;
      }
      case 'Canceladas': {
        const canceledStates: Array<string> = [
          Enums.bookingStatus.Cancelada, 
          Enums.bookingStatus.Eliminada, 
          Enums.bookingStatus.Caducada
        ];
        this.filteredBookings = this.bookings.filter(booking => {
          return (canceledStates.find(x => x === booking.bookingState));
        }).sort(function(a, b) {
          if (a.updatedAt < b.updatedAt) { return -1 };
          if (a.updatedAt > b.updatedAt) { return 1 };
          return 0;
        });
        this.notificationBadgesProvider.resetBadge('bookCanc');
        this.badgeCanc = 0;
        break;
      }
    }
  }

}
