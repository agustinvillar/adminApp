import { Component } from '@angular/core';
import {
  ActionSheetController,
  Events,
  IonicPage,
  ModalController,
} from 'ionic-angular';
import moment from 'moment';
import { Subscription } from 'rxjs';
import swal from 'sweetalert2';
import * as Enums from '../../app/enums';
import { Bookings } from '../../models/bookings';
import { Store } from '../../models/store';
import { TableOpeningFamily } from '../../models/tableOpeningFamily';
import { GeneralProvider } from '../../providers/API/general/general';
import { BookingProvider } from '../../providers/booking/booking';
import { NotificationBadgesProvider } from '../../providers/notificationBadges/notificationBadges';
import { StoreProvider } from '../../providers/store/store';
import { UserProvider } from '../../providers/user/user';
import { ModalBookingPage } from '../modalBooking/modalBooking';
import { ModalmanualbookingPage } from '../modalmanualbooking/modalmanualbooking';
import { LoadingProvider } from './../../providers/loading/loading';

@IonicPage()
@Component({
  selector: 'page-booking',
  templateUrl: 'booking.html',
})
export class BookingPage {
  bookings: Array<Bookings>;
  filteredBookings: Array<Bookings>;
  bookingStateTab: 'Confirmadas' | 'Canceladas' | 'Asistidas';
  badgeConf: number = 0;
  badgeCanc: number = 0;
  badgeAsist: number = 0;
  store: Store;
  tableCollectionFamily: Array<TableOpeningFamily>;
  timerToRefresh: number;
  subscriptionsArray: Array<Subscription> = [];

  constructor(
    public modalCtrl: ModalController,
    public bookingProvider: BookingProvider,
    public actionSheetCtrl: ActionSheetController,
    public events: Events,
    public userProvider: UserProvider,
    public notificationBadgesProvider: NotificationBadgesProvider,
    private loading: LoadingProvider,
    public generalProvider: GeneralProvider,
    private storeProvider: StoreProvider
  ) {
    this.store = this.storeProvider.getCurrent();
    this.bookings = this.bookingProvider.getAllBooks();
    this.bookingStateTab = 'Confirmadas';
    this.filterBookings();

    let noti = this.notificationBadgesProvider.getNotificationBadges();
    this.badgeConf = noti.bookConf;
    this.badgeCanc = noti.bookCanc;
    this.badgeAsist = noti.bookAsist;

    this.resetBadge();
    this.refreshLightStatus();
  }

  ionViewDidEnter() {
    this.events.subscribe('IntervalOneMinute', () => {
      this.refreshLightStatus();
    });
  }

  ionViewWillLeave() {
    this.events.unsubscribe('IntervalOneMinute');
    this.subscriptionsArray.forEach((sub) => {
      if (sub) sub.unsubscribe();
    });
  }

  ngOnInit() {
    this.events.subscribe('bookConfUpdate', (res) => {
      this.badgeConf = res;
    });
    this.events.subscribe('bookCancUpdate', (res) => {
      this.badgeCanc = res;
    });
    this.events.subscribe('bookAsistUpdate', (res) => {
      this.badgeAsist = res;
    });
    let sub = this.bookingProvider.bookingsSubject.subscribe((books) => {
      this.bookings = books;
      this.filterBookings();
    });
    this.subscriptionsArray.push(sub);
  }

  // show order modal
  viewBooking(booking) {
    this.loading.present('Cargando Reserva...');
    this.resetBadge();

    if (booking.manualBooking) {
      let modal = this.modalCtrl.create(ModalBookingPage, { booking: booking });
      modal.present().then(() => {
        this.loading.dismiss();
      });
    } else {
      this.userProvider
        .getCustomer(booking.userId)
        .take(1)
        .subscribe((user) => {
          if (user) {
            if (user.bookingAmount > 1) {
              if (user.bookingNotAssisted) {
                user.bookingShowUpPercent =
                  100 - (user.bookingNotAssisted * 100) / user.bookingAmount;
              } else {
                user.bookingShowUpPercent = 100;
              }
            }
            let modal = this.modalCtrl.create(ModalBookingPage, {
              booking: booking,
              percent: user.bookingShowUpPercent,
            });
            modal.onDidDismiss(() => {
              this.filterBookings();
            });
            modal.present().then(() => {
              this.loading.dismiss();
            });
          } else {
            this.loading.dismiss();
            swal({
              title: 'Usuario no encontrado',
              html: 'El usuario para esta reserva ya no existe en el sistema',
              type: 'warning',
              showCancelButton: false,
              showConfirmButton: true,
            });
          }
        });
    }
  }

  viewManualBooking(booking) {
    let modal2 = this.modalCtrl.create(
      ModalmanualbookingPage,
      { booking: booking },
      { cssClass: 'custom-modal', enableBackdropDismiss: true }
    );
    modal2.onDidDismiss((data) => {
      this.filterBookings();
    });
    modal2.present();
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
            handler: () => {
              this.loading.present('Cancelando reserva');
              this.bookingProvider.deleteBooking(booking.id).then(
                (res) => {
                  this.loading.dismiss();
                },
                (err) => {
                  this.loading.dismiss();
                }
              );
            },
          },
          {
            text: 'Cancelar',
            role: 'cancel',
            handler: () => {},
          },
        ],
      });
      actionSheet.present();
    }
  }

  resetBadge() {
    switch (this.bookingStateTab) {
      case 'Confirmadas': {
        this.notificationBadgesProvider.resetBadge('bookConf');
        this.badgeConf = 0;
        break;
      }
      case 'Canceladas': {
        this.notificationBadgesProvider.resetBadge('bookCanc');
        this.badgeCanc = 0;
        break;
      }
      case 'Asistidas': {
        this.notificationBadgesProvider.resetBadge('bookAsist');
        this.badgeAsist = 0;
        break;
      }
    }
  }

  filterBookings() {
    switch (this.bookingStateTab) {
      case 'Confirmadas': {
        this.filteredBookings = this.bookings
          .filter((booking) => {
            return booking.bookingState === Enums.bookingStatus.Aceptada;
          })
          .sort(function (a, b) {
            if (a.bookingDate < b.bookingDate) {
              return -1;
            }
            if (a.bookingDate > b.bookingDate) {
              return 1;
            }
            return 0;
          });
        this.getUsernames();
        break;
      }
      case 'Canceladas': {
        const canceledStates: Array<string> = [
          Enums.bookingStatus.Cancelada,
          Enums.bookingStatus.Caducada,
          Enums.bookingStatus.Eliminada,
        ];
        this.filteredBookings = this.bookings
          .filter((booking) => {
            return canceledStates.find((x) => x === booking.bookingState);
          })
          .sort(function (a, b) {
            if (a.updatedAt < b.updatedAt) {
              return -1;
            }
            if (a.updatedAt > b.updatedAt) {
              return 1;
            }
            return 0;
          });
        this.getUsernames();
        break;
      }
      case 'Asistidas': {
        this.filteredBookings = this.bookings
          .filter((booking) => {
            return booking.bookingState === Enums.bookingStatus.asistida;
          })
          .sort(function (a, b) {
            if (a.bookingDate < b.bookingDate) {
              return -1;
            }
            if (a.bookingDate > b.bookingDate) {
              return 1;
            }
            return 0;
          });
        this.getUsernames();
        break;
      }
    }
  }

  private getUsernames() {
    this.filteredBookings.forEach((b) => {
      if (!b.userName || b.userName == '') {
        this.userProvider
          .getCustomer(b.userId)
          .take(1)
          .subscribe((cus) => {
            b.userName = cus.name;
          });
      }
    });
  }

  getUsername(booking: Bookings) {
    this.userProvider
      .getCustomer(booking.userId)
      .take(1)
      .subscribe((cus) => {
        booking.userName = cus.name;
      });
  }

  refreshLightStatus() {
    let nowDateString = this.generalProvider
      .getCalculatedTime()
      .format('YYYY-MM-DD');
    let startDate = moment(nowDateString, 'YYYY-MM-DD');
    let nowTimeString = this.generalProvider
      .getCalculatedTime()
      .format('HH:mm');
    let startTime = moment(nowTimeString, 'HH:mm');

    this.filteredBookings.forEach((b) => {
      let bookingDateString = moment(b.bookingDate, 'YYYY-MM-DD').format(
        'YYYY-MM-DD'
      );
      let finalDate = moment(bookingDateString, 'YYYY-MM-DD');
      let bookingHourString = moment(b.bookingHour, 'HH:mm').format('HH:mm');
      let finalHour = moment(bookingHourString, 'HH:mm');

      let difDays = moment
        .duration(
          moment(finalDate, 'YYYY-MM-DD').diff(moment(startDate, 'YYYY-MM-DD'))
        )
        .asDays();
      let difMins = moment
        .duration(moment(finalHour, 'HH:mm').diff(moment(startTime, 'HH:mm')))
        .asMinutes();

      if (difDays == 0 && difMins <= 30) {
        b.lightStatus = Enums.ReservationLightStatus.RED;
      } else if (difDays == 0 && difMins > 30) {
        b.lightStatus = Enums.ReservationLightStatus.YELLOW;
      } else {
        b.lightStatus = Enums.ReservationLightStatus.GREEN;
      }
    });
  }
}
