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



  // change status to preparando
  confirmBooking() {
    this.dismiss();
    this.loadingProvider.present('cargando...');
    if (this.bookingTable != null) {
      if (this.bookingTable <= 0) {
        this.loadingProvider.dismiss();
        Swal({
          type: 'info',
          title: 'Error',
          html: 'Para poder aceptar la reserva se debe asignar una mesa correcta' +
            '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsAccept" type="button" role="button"" class="customSwalBtnRed">' + 'Aceptar' + '</button>',
          showCancelButton: false,
          showConfirmButton: false,
        });
        let btn3 = document.getElementById("btnGiveOptionsAccept");
        btn3.addEventListener("click", (e: Event) => {
          Swal.close();
        });
      }
      else {
        this.generalProvider.getServerIncremental().then(time => {
          this.bookingProvider.confirmBooking(this.booking.id, this.bookingTable, time);
          this.loadingProvider.dismiss();
          this.dismiss();
        });
      }
    }
    else {
      this.loadingProvider.dismiss();
      Swal({
        type: 'info',
        title: 'Error',
        html: 'Para aceptar la reserva debe asignar una mesa' +
          '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsAccept" type="button" role="button"" class="customSwalBtnRed">' + 'Aceptar' + '</button>',
        showCancelButton: false,
        showConfirmButton: false,
      });
      let btn3 = document.getElementById("btnGiveOptionsAccept");
      btn3.addEventListener("click", (e: Event) => {
        Swal.close();
      });
    }
  }

  confirmStay(){
    this.loadingProvider.present('cargando...')
    try{
      this.loadingProvider.dismiss();
      Swal({
        type: 'question',
        title: "Confirmar asistencia",
        html: "¿Está seguro de que desea confirmar la asistencia a ésta reserva?" +
          '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsAccept" type="button" role="button"" class="customSwalBtnGreen">' + 'Aceptar' + '</button>' +
          '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsCancel" type="button" role="button"" class="customSwalBtnRed">' + 'Cancelar' + '</button>',
        showCancelButton: false,
        allowOutsideClick: false,
        showConfirmButton: false,
      });
      let btn = document.getElementById("btnGiveOptionsAccept");
      btn.addEventListener("click", (e: Event) => {
        this.bookingProvider.updateStayConfirmed(this.booking.id);
        Swal({
          type: 'success',
          title: 'Éxito!',
          html: 'Asistencia confirmada!',
          showConfirmButton: false,
          showCancelButton: false,
          timer: 2000
        });
        this.viewCtrl.dismiss();
      });
      let btn2 = document.getElementById("btnGiveOptionsCancel");
      btn2.addEventListener("click", (e: Event) =>{
        Swal.close();
      })
    }
    catch(err){
      this.loadingProvider.dismiss();
      Swal({
        type: 'error',
        title: 'Error',
        html: 'Ha ocurrido un error al confirmar la asistencia',
        showConfirmButton: false,
        showCancelButton: false,
        timer: 2000
      })
    }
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
