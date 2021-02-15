import { Component } from '@angular/core';
import { NavController, NavParams, ViewController } from 'ionic-angular';
import { CalendarComponentOptions } from 'ion2-calendar';
import { Store } from '../../models/store';
import moment from 'moment';
import { StoreProvider } from '../../providers/store/store';
import { LoadingProvider } from '../../providers/loading/loading';
import { BookingProvider } from '../../providers/booking/booking';
import Swal from 'sweetalert2'
import { CALENDAR_WARNING, ERROR_PERMISSION_CANCEL_PREORDER } from '../../providers/errors';
import { GeneralProvider } from '../../providers/API/general/general';
import { OrderProvider } from '../../providers/order/order';
import { CommonCodeProvider } from '../../providers/common-code/common-code';

/**
 * Generated class for the ModalCalendarPage page.
 *
 * See https://ionicframework.com/docs/components/#navigation for more info on
 * Ionic pages and navigation.
 */
@Component({
  selector: 'page-modal-calendar',
  templateUrl: 'modal-calendar.html',
})
export class ModalCalendarPage {
  dateMulti: string[];
  optionsMulti: CalendarComponentOptions = {
    pickMode: 'multi',
    from: new Date(),
  };
  restaurant: Store;

  constructor(public navCtrl: NavController, public navParams: NavParams,
    private storeProvider: StoreProvider, public viewCtrl: ViewController,
    private loadingProvider: LoadingProvider, public bookingProvider: BookingProvider,
    private generalProvider: GeneralProvider, private orderProvider: OrderProvider,
    private commonCodeProvider: CommonCodeProvider) {
    this.restaurant = this.storeProvider.getCurrent();
    this.getCalendar();
  }

  ionViewDidLoad() {
    // console.log('ionViewDidLoad ModalCalendarPage');
  }

  getCalendar() {
    this.dateMulti = [];
    let now = this.generalProvider.getCalculatedTime().format('YYYY-MM-DD HH:mm');
    if (this.restaurant.closedDaysCalendar) {
      for (let day of this.restaurant.closedDaysCalendar) {
        if (now <= day) this.dateMulti.push(day);
      }
    }
  }

  saveArray() {
    this.restaurant.closedDaysCalendar = [];
    for (let date of this.dateMulti) {
      this.restaurant.closedDaysCalendar.push(moment(date).format());
    }
  }

  dismiss() {
    this.viewCtrl.dismiss();
  }

  save() {
    Swal({
      title: 'ATENCION',
      type: 'question',
      html: CALENDAR_WARNING + ' <br><br><div class="swalButtonContainer"><button id="btnCashConfirmationCancel" type="button" role="button"" class="customSwalBtnRed">' + 'Cancelar' + '</button>' +
        '<button id="btnCashConfirmationOk" type="button" role="button" class="customSwalBtnGreen" >' + 'Proseguir' + '</button><br></div>',
      showCancelButton: false,
      allowOutsideClick: false,
      showConfirmButton: false,
    });
    let btn = document.getElementById("btnCashConfirmationOk");
    btn.addEventListener("click", (e: Event) => {
      Swal.close();
      this.loadingProvider.present('guardando...');
      this.saveArray();
      this.bookingProvider.checkIfBookingsAreStillValid(this.restaurant, 'El restaurante cerrará').then(res => {
        let closedToday = this.storeProvider.getCurrent().closedDaysCalendar.find(date => {
          return moment(date, 'YYYY-MM-DD').format('YYYY-MM-DD') == this.generalProvider.getCalculatedTime().format('YYYY-MM-DD');
        });
        this.storeProvider.updateCalendar(this.restaurant).then(res => {
          this.loadingProvider.dismiss();
          this.dismiss();
        })
      }).catch(err => {
        if (err.status == 500) this.commonCodeProvider.showErrorMsg(ERROR_PERMISSION_CANCEL_PREORDER);
        this.loadingProvider.dismiss();
      })
    });
    let btn2 = document.getElementById("btnCashConfirmationCancel");
    btn2.addEventListener("click", (e: Event) => Swal.close());
  }

}
