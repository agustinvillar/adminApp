import { SettingProvider } from '../../providers/setting/setting';
import { Component } from '@angular/core';
import { ModalController,ActionSheetController, ToastController, Events, MenuController, LoadingController } from 'ionic-angular';
import { ModalBookingPage } from "../modalBooking/modalBooking";
import { BookingProvider } from "../../providers/booking/booking";
import { Bookings } from "../../models/bookings";
import { NotificationBadgesProvider } from '../../providers/notificationBadges/notificationBadges';
import { mercadoPago } from '../../app/app.module';
import { ModalmanualbookingPage } from '../modalmanualbooking/modalmanualbooking';
import { TableOpeningFamily } from '../../models/tableOpeningFamily';
import { UserProvider } from '../../providers/user/user';
import * as Enums from '../../app/enums';
import { Subscription } from 'rxjs';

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
  modal: any;
  bookingStateTab: 'Confirmadas' | 'Canceladas';
  badgeConf: number = 0;
  badgeCanc: number = 0;
  subscriptionArray: Array<Subscription> = [];
  badgesSubscription:Subscription;
  tableCollectionFamily: Array<TableOpeningFamily>;
  pinMenu:boolean;

  constructor(public modalCtrl: ModalController, public bookingProvider: BookingProvider,
    public actionSheetCtrl: ActionSheetController, public settingProvider : SettingProvider,
    public toast: ToastController, public events:Events, public userProvider:UserProvider,
    public notificationBadgesProvider: NotificationBadgesProvider, public menu: MenuController,
    public loadingCtrl: LoadingController) {
    // get data from firebase
    this.pinMenu = this.userProvider.getPinUnPin();
    this.events.subscribe("pinUnPin", value => {
      this.pinMenu = value;
    });
    this.bookings = this.bookingProvider.getAllBooks();    
    this.bookingStateTab = 'Confirmadas';
    this.filterBookings();
    this.settingProvider.checkBillingPermission(mercadoPago.store_id);
    
    this.badgesSubscription = this.notificationBadgesProvider.badgesSubject.subscribe(badges => {
      this.badgeConf = badges.bookConf;
      this.badgeCanc = badges.bookCanc;
    });
    this.subscriptionArray.push(this.badgesSubscription);
  }
  
  ngOnInit() {    
    this.events.subscribe('foundNewBook', bookings => {
      this.bookings = bookings;
      this.filterBookings();
    });
  }

  // show order modal
  viewBooking(booking) {
    const loading = this.loadingCtrl.create({
      content:'Cargando Reserva...',
    })
    loading.present();
    this.resetBadge();
    if(booking.manualBooking){
      let modal = this.modalCtrl.create(ModalBookingPage, {booking: booking});
      modal.present().then(() => {
        loading.dismiss();
      });
    }
    else{
      this.userProvider.getCustomer(booking.userId).take(1).subscribe(user => {
        if(user.bookingAmount >1) {
          if(user.bookingNotAssisted) {
            user.bookingShowUpPercent =  100 -(user.bookingNotAssisted * 100 /user.bookingAmount);
          }else{
            user.bookingShowUpPercent = 100;
          }
        }
        let modal = this.modalCtrl.create(ModalBookingPage, {booking: booking, percent: user.bookingShowUpPercent});
        modal.present().then(() => {
          loading.dismiss();
        });
      });
    }
  }

  viewManualBooking(booking){
    this.modal = this.modalCtrl.create(ModalmanualbookingPage, {booking: booking}, {cssClass: 'custom-modal', enableBackdropDismiss: true});
    this.modal.present();
  }

 

  // show options
  showOptions(booking) {
    if (this.bookingStateTab === 'Canceladas') {
      this.resetBadge();
      let actionSheet = this.actionSheetCtrl.create({
        title: 'Opciones',
        buttons: [
          {
            text: 'Borrar Reserva',
            role: 'destructive',
            handler: () => { this.bookingProvider.deleteBooking(booking.id); }
          },
          {
            text: 'Cancelar',
            role: 'cancel',
            handler: () => { }
          }
        ]
      });
      actionSheet.present();
    }
  }

  openMenu(){
    this.menu.open();
  }

  resetBadge() {
    switch (this.bookingStateTab) {
      case "Confirmadas": {
        this.notificationBadgesProvider.resetBadge('bookConf');
        break;
      }
      case "Canceladas": {
        this.notificationBadgesProvider.resetBadge('bookCanc');
        break;
      }
    }
  }

  filterBookings() {
    switch (this.bookingStateTab) {
      case 'Confirmadas': {
        this.filteredBookings = this.bookings.filter(booking => {
          return (booking.bookingState === Enums.bookingStatus.Aceptada);
        }).sort(function(a, b) {
          if (a.bookingDate < b.bookingDate) { return -1 };
          if (a.bookingDate > b.bookingDate) { return 1 };
          return 0;
        });
        break;
      }
      case 'Canceladas': {
        const canceledStates: Array<string> = [
          Enums.bookingStatus.Cancelada, 
          Enums.bookingStatus.Caducada
        ];
        this.filteredBookings = this.bookings.filter(booking => {
          return (canceledStates.find(x => x === booking.bookingState));
        }).sort(function(a, b) {
          if (a.updatedAt < b.updatedAt) { return -1 };
          if (a.updatedAt > b.updatedAt) { return 1 };
          return 0;
        });
        break;
      }
    }
  }

  ionViewWillLeave() {
    this.modal.dismiss();
    this.subscriptionArray.filter(sub => sub !== undefined).map(subs => subs.unsubscribe());
  }

}
