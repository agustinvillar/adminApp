import { Component } from '@angular/core';
import { IonicPage, NavController, NavParams, ViewController } from 'ionic-angular';
import { Bookings } from '../../models/bookings';
import { BookingProvider } from '../../providers/booking/booking';
import swal from 'sweetalert2';

/**
 * Generated class for the ModalcaducedbookingPage page.
 *
 * See https://ionicframework.com/docs/components/#navigation for more info on
 * Ionic pages and navigation.
 */

@Component({
  selector: 'page-modalcaducedbooking',
  templateUrl: 'modalcaducedbooking.html',
})
export class ModalcaducedbookingPage {

  booking: Bookings;
  total: any;

  constructor(public navCtrl: NavController, public navParams: NavParams, private viewCtrl: ViewController,
    private bookingProvider: BookingProvider) {
   this.booking = navParams.get('book');
   this.total = navParams.get('total');
  }

  dismiss(){
    this.viewCtrl.dismiss();
  }

  confirmDebt(book){
    swal({
      type: 'info',
      title: '¿Desea confirmar la reserva como deudora?',
      html: 'Al confirmar que el cliente no asistio, se le generara una deuda al mismo.' +
        '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsCancel" type="button" role="button"" class="customSwalBtnRed">' + 'Cancelar' + '</button>' +
        '<button id="btnGiveOptionsOk" type="button" role="button" class="customSwalBtnGreen" >' + 'Confirmar' + '</button><br></div>',
      showCancelButton: false,
      showConfirmButton: false,
    });
    let btn = document.getElementById('btnGiveOptionsOk')
    btn.addEventListener('click', (e:Event) =>{
      swal.close();
      this.bookingProvider.setBookingAsMorose(book.id);
      swal({
        type: 'success',
        title: 'Reserva marcada como deudora',
        timer: 2000
      });
    });
    let btn2 = document.getElementById('btnGiveOptionsCancel')
    btn2.addEventListener('click', (e: Event)=>{
      swal.close();
    })
  }

  confirmOk(book){
    swal({
      type: 'info',
      title: '¿Desea confirmar la reserva como regular?',
      html: 'Al confirmar que la reserva como regular, no se le generara una deuda al usuario.' +
        '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsCancel" type="button" role="button"" class="customSwalBtnRed">' + 'Cancelar' + '</button>' +
        '<button id="btnGiveOptionsOk" type="button" role="button" class="customSwalBtnGreen" >' + 'Confirmar' + '</button><br></div>',
      showCancelButton: false,
      showConfirmButton: false,
    });
    let btn = document.getElementById('btnGiveOptionsOk')
    btn.addEventListener('click', (e:Event) =>{
      swal.close();
      this.bookingProvider.setBookingRegular(book.id);
      swal({
        type: 'success',
        title: 'Reserva marcada como regular',
        timer: 2000
      });
    });
    let btn2 = document.getElementById('btnGiveOptionsCancel')
    btn2.addEventListener('click', (e: Event)=>{
      swal.close();
    })
  }
}
