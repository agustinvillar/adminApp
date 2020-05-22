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
  loader: Loading;
  

  constructor(public viewCtrl: ViewController, public navParams: NavParams,
    public bookingProvider: BookingProvider, public storeProvider: StoreProvider,
    public generalProvider: GeneralProvider, public loadingCtrl: LoadingController,
    public events:Events, public paymentProvider:PaymentProvider) {
      super(viewCtrl, events)
    this.booking = navParams.get('booking');
    this.percent = navParams.get('percent');
    this.manualBooking = this.booking.manualBooking;
    this.store = this.storeProvider.getCurrent();
  }

  // dismiss modal
  dismiss() {
    this.viewCtrl.dismiss();
  }



  // change status to preparando
  confirmBooking() {
    this.dismiss();
    if (this.bookingTable != null) {
    if(this.bookingTable <= 0){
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
    else{
      this.generalProvider.getServerIncremental().then(time => {
        this.bookingProvider.confirmBooking(this.booking.id, this.bookingTable, time);
        this.dismiss();
      });
    }
  }
  else{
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
    try{
      Swal({
        type: 'question',
        title: "Confirmar asistencia",
        html: "¿Está seguro de que desea confirmar la asistencia a ésta reserva?" +
          '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsAccept" type="button" role="button"" class="customSwalBtnGreen">' + 'Aceptar' + '</button>' +
          '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsCancel" type="button" role="button"" class="customSwalBtnRed">' + 'Cancelar' + '</button>',
        showCancelButton: false,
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
      let timenow = moment(moment.now()).format('YYYY-MM-DD HH:mm:ss');
      let a = moment(this.booking.bookingDate,'YYYY-MM-DD').format('YYYY-MM-DD') + ' ' + moment(this.booking.bookingHour, 'HH:mm:ss').format('HH:mm:ss');
      let ahour = moment(a, 'YYYY-MM-DD HH:mm:ss').format('YYYY-MM-DD HH:mm:ss')
      let dif = moment(ahour).diff(timenow, 'hours');
      if(dif > 24){
        this.loader = this.loadingCtrl.create({
          content: 'Cancelando reserva...',
        });
        this.loading.present();
        this.paymentProvider.refundBooking(booking.id).then(() => {
        this.storeProvider.cancelBookingTransaction(date, booking.guestQuantity).then(res => {
          booking.bookingState = status;
          this.bookingProvider.cancelBooking(booking,{reason:'El restaurante la canceló manualmente'}).then( res=>{
            this.loader.dismiss();
            this.viewCtrl.dismiss();
          });
        }, err=>{
          this.loader.dismiss();
        })
        Swal.close();
      }
      else{
        Swal({
          title: 'No puede cancelar una reserva que se encuentre a menos de 24 horas de la misma',
          type: 'error',
          showCloseButton: true,
        });
      }
      });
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
      let date = moment(this.booking.bookingDate);
      let day = date.date();
      let timenow = moment(moment.now()).format('YYYY-MM-DD HH:mm:ss');
      let a = moment(this.booking.bookingDate,'YYYY-MM-DD').format('YYYY-MM-DD') + ' ' + moment(this.booking.bookingHour, 'HH:mm:ss').format('HH:mm:ss');
      let ahour = moment(a, 'YYYY-MM-DD HH:mm:ss').format('YYYY-MM-DD HH:mm:ss')
      let dif = moment(ahour).diff(timenow, 'hours');
      let month = date.month() + 1;
      if(this.booking.bookingState == "aceptada"){
        if(dif > 24){
          this.cancelBooking(this.booking);
          Swal.close();  
        }
        else{
          Swal({
            title: 'No puede cancelar una reserva que se encuentre a menos de 24 horas de la misma',
            type: 'error',
            showCloseButton: true,
          });
        }
      }
      else{
        this.cancelBooking(this.booking);
        Swal.close();  
      }
    }
}
