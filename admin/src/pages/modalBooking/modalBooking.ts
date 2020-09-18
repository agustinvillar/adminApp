import { Component } from '@angular/core';
import { ViewController, NavParams, Loading, LoadingController, Events } from 'ionic-angular';
import { BookingProvider } from "../../providers/booking/booking";
import { Bookings } from "../../models/bookings";
import moment from 'moment';
import { Store } from '../../models/store';
import { StoreProvider } from '../../providers/store/store';
import Swal from 'sweetalert2';
import { GeneralProvider } from '../../providers/API/general/general';
import * as Enums from '../../app/enums';
import { PaymentProvider } from '../../providers/payment/payment';
import { ModalPage } from '../abstracts/modal';
import { OrderProvider } from '../../providers/order/order';
import { LoadingProvider } from '../../providers/loading/loading';

@Component({
  selector: 'page-modalBooking',
  templateUrl: 'modalBooking.html',
})
export class ModalBookingPage extends ModalPage{
  booking: Bookings;
  bookingTable: any;
  manualBooking: boolean;
  store: Store;
  percent: number;
  loading: Loading;
  canConfirm: boolean = false;


  constructor(public viewCtrl: ViewController, public navParams: NavParams,
    public bookingProvider: BookingProvider, public storeProvider: StoreProvider,
    public generalProvider: GeneralProvider, public loadingCtrl: LoadingController,
    public events:Events, public paymentProvider:PaymentProvider, public orderProvider:OrderProvider,
    private loadingProvider: LoadingProvider) {
      super(viewCtrl, events)
    this.booking = navParams.get('booking');
    this.percent = navParams.get('percent');
    this.manualBooking = this.booking.manualBooking;
    this.store = this.storeProvider.getCurrent();
    this.generalProvider.getServerTime().then(time=>{
      let today = moment(time, 'YYYY-MM-DD HH:mm');
      let bookingDate = moment(this.booking.bookingDate, 'YYYY-MM-DD HH:mm');
      if(today.isAfter(bookingDate)){
        this.canConfirm = true;
      }
    })
  }

  // dismiss modal
  dismiss() {
    this.viewCtrl.dismiss();
  }

  cancelBooking(booking) {
    this.loadingProvider.present('cargando...');
    this.generalProvider.getServerTime().then(time => {
      let date = moment(booking.bookingDate);
      let now = moment(time, 'YYYY-MM-DD HH:mm');
      let diff = date.diff(now, 'minutes', true);
      let potentialDebt = 150;
      if (booking.guestQuantity > 2) {
        potentialDebt += (150 * (booking.guestQuantity - 2));
      }
      let title = 'Cancelar Reserva';
      let body = '¿Seguro que desea cancelar la reserva?' +
        '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsCancel" type="button" role="button"" class="customSwalBtnRed roundedButton">' + 'Cancelar reserva' + '</button>' +
        '<button id="btnGiveOptionsOk" type="button" role="button" class="customSwalBtnGreen roundedButton">' + 'No cancelar' + '</button><br></div>';
        this.loadingProvider.dismiss();
      Swal({
        type: 'warning',
        title: title,
        html: body,
        showCancelButton: false,
        showConfirmButton: false,
      });
      let btn = document.getElementById("btnGiveOptionsOk");
      btn.addEventListener("click", (e: Event) => {
        Swal.close();
      });
      let btn2 = document.getElementById("btnGiveOptionsCancel");
      btn2.addEventListener("click", (e: Event) => {
        this.loading = this.loadingCtrl.create({
          content: 'Cancelando reserva ...',
        });
        this.loading.present();
        this.paymentProvider.refundBooking(booking.id).then(() => {
        this.storeProvider.cancelBookingTransaction(date, booking.guestQuantity).then(res => {
          booking.bookingState = status;
          this.orderProvider.cancelBookingOrders(booking);
          this.bookingProvider.cancelBooking(booking, { reason: 'El restaurante la canceló manualmente.' }).then(res => {
            this.loading.dismiss();
            this.viewCtrl.dismiss();
          });
        }, err => {
          this.loading.dismiss();
          this.viewCtrl.dismiss();
        });
      }, err => {
        this.loading.dismiss();
      })
      Swal.close();
    });
    });
  }

  // change status to preparando
  eraseBooking() {
    this.booking.bookingState = Enums.bookingStatus.EliminadaAdm;
    this.dismiss();
  }

  // cancel order
  cancel() {
    if (this.booking.bookingState == Enums.bookingStatus.Aceptada) {
      this.cancelBooking(this.booking);
      Swal.close();
    }
    else {
      this.cancelBooking(this.booking);
      Swal.close();
    }
  }
}
