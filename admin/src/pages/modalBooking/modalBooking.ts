import { Component } from '@angular/core';
import {
  Events,
  IonicPage,
  Loading,
  NavParams,
  ViewController,
} from 'ionic-angular';
import moment from 'moment';
import Swal from 'sweetalert2';
import * as Enums from '../../app/enums';
import { Bookings } from '../../models/bookings';
import { Store } from '../../models/store';
import { GeneralProvider } from '../../providers/API/general/general';
import { BookingProvider } from '../../providers/booking/booking';
import { CANCEL_ERROR_TYPE } from '../../providers/constants';
import { LoadingProvider } from '../../providers/loading/loading';
import { OrderProvider } from '../../providers/order/order';
import { PaymentProvider } from '../../providers/payment/payment';
import { SettingProvider } from '../../providers/setting/setting';
import { StoreProvider } from '../../providers/store/store';
import { UserProvider } from '../../providers/user/user';
import { ModalPage } from '../abstracts/modal';
import { PricesProvider } from '../../providers/prices/prices';
import { PrintEventProvider } from '../../providers/printEvent/printEvent';

@IonicPage()
@Component({
  selector: 'page-modalBooking',
  templateUrl: 'modalBooking.html',
})
export class ModalBookingPage extends ModalPage {
  booking: Bookings;
  bookingTable: any;
  manualBooking: boolean;
  store: Store;
  percent: number;
  loading: Loading;
  canConfirm: boolean = false;

  constructor(
    public viewCtrl: ViewController,
    public navParams: NavParams,
    public bookingProvider: BookingProvider,
    public storeProvider: StoreProvider,
    public generalProvider: GeneralProvider,
    private loadingProvider: LoadingProvider,
    public events: Events,
    public paymentProvider: PaymentProvider,
    public orderProvider: OrderProvider,
    public userProvider: UserProvider,
    public settingsProvider: SettingProvider,
    public printEventProvider: PrintEventProvider,
    public priceServ: PricesProvider
  ) {
    super(viewCtrl, events);
    this.booking = navParams.get('booking');
    this.percent = navParams.get('percent');
    this.manualBooking = this.booking.manualBooking;
    this.store = this.storeProvider.getCurrent();
    this.generalProvider.getServerTime().then((time) => {
      let today = moment(time, 'YYYY-MM-DD HH:mm');
      let bookingDate = moment(this.booking.bookingDate, 'YYYY-MM-DD HH:mm');
      if (today.isAfter(bookingDate)) {
        this.canConfirm = true;
      }
    });
  }

  dismiss() {
    this.viewCtrl.dismiss();
  }

  cancelBooking(booking) {
    this.loadingProvider.present('cargando...');
    this.generalProvider.getServerTime().then(() => {
      let date = moment(booking.bookingDate);
      let potentialDebt = 150;
      if (booking.guestQuantity > 2) {
        potentialDebt += 150 * (booking.guestQuantity - 2);
      }
      let title = 'Cancelar Reserva';
      let body =
        '¿Seguro que desea cancelar la reserva?' +
        '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsCancel" type="button" role="button"" class="customSwalBtnRed roundedButton">' +
        'Cancelar reserva' +
        '</button>' +
        '<button id="btnGiveOptionsOk" type="button" role="button" class="customSwalBtnGreen roundedButton">' +
        'No cancelar' +
        '</button><br></div>';
      this.loadingProvider.dismiss();
      Swal({
        type: 'warning',
        title: title,
        html: body,
        showCancelButton: false,
        showConfirmButton: false,
      });
      let btn = document.getElementById('btnGiveOptionsOk');
      btn.addEventListener('click', (e: Event) => {
        Swal.close();
      });
      let btn2 = document.getElementById('btnGiveOptionsCancel');
      btn2.addEventListener('click', async (e: Event) => {
        try {
          let user = this.userProvider.getCurrentUser();
          if (user.isSuperUser) await this.checkPassword();
          this.loadingProvider.present('Cancelando reserva ...');
          this.paymentProvider.refundBooking(booking.id).then(
            () => {
              this.bookingProvider
                .cancelBookingTransaction(date, booking.guestQuantity)
                .then(
                  (res) => {
                    booking.bookingState = status;
                    this.orderProvider.refundBookingOrders(booking);
                    this.bookingProvider
                      .cancelBooking(booking, {
                        reason: 'El restaurante la canceló manualmente.',
                      })
                      .then((res) => {
                        this.loadingProvider.dismiss();
                        this.viewCtrl.dismiss();
                      });                   

                    this.printEventProvider.add(Enums.PrintEvents.CANCELED_BOOKING, booking.id, null);
                  },
                  (err) => {
                    this.loadingProvider.dismiss();
                    this.viewCtrl.dismiss();
                  }
                );
            },
            (err) => {
              this.loadingProvider.dismiss();
            }
          );
          Swal.close();
        } catch (error) {
          if (error != CANCEL_ERROR_TYPE) {
            this.loadingProvider.dismiss();
            return Swal({
              type: 'error',
              title: error,
              heightAuto: false,
            });
          }
          this.loadingProvider.dismiss();
        }
      });
    });
  }

  async checkPassword() {
    const res = await Swal({
      title: 'Ingrese contraseña',
      input: 'password',
      showCancelButton: true,
      cancelButtonText: 'Cancelar',
      heightAuto: false,
    });
    if (!res.dismiss) {
      if (!res.value) throw 'Ingrese contraseña';
      return await this.settingsProvider.checkPassword(
        res.value,
        'discountCreation'
      );
    } else throw CANCEL_ERROR_TYPE;
  }

  eraseBooking() {
    this.booking.bookingState = Enums.bookingStatus.EliminadaAdm;
    this.dismiss();
  }

  cancel() {
    if (this.booking.bookingState == Enums.bookingStatus.Aceptada) {
      this.cancelBooking(this.booking);
      Swal.close();
    } else {
      this.cancelBooking(this.booking);
      Swal.close();
    }
  }

}
