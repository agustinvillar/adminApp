import { Component } from '@angular/core';
import { NavController, ModalController,ActionSheetController, ToastController } from 'ionic-angular';
import { Store } from '../../models/store';
import { StoreProvider } from '../../providers/store/store';
import { CalendarComponentOptions } from 'ion2-calendar'
import { BookingProvider } from '../../providers/booking/booking';
import moment from 'moment';
/*
  Generated class for the LoginPage page.

  See http://ionicframework.com/docs/v2/components/#navigation for more info on
  Ionic pages and navigation.
*/
@Component({
  selector: 'page-availability',
  templateUrl: 'availability.html',
})
export class AvailabilityPage {
  resto: Store;
  dateMulti: string[];
  type: 'string'; // 'string' | 'js-date' | 'moment' | 'time' | 'object'
  optionsMulti: CalendarComponentOptions = {
    pickMode: 'multi'
  };

  constructor(public nav: NavController,  public modalCtrl: ModalController, public storeProvider: StoreProvider,
    public toastCtrl: ToastController, public actionSheetCtrl: ActionSheetController, private bookingProvider: BookingProvider) {
    // get data from firebase
    this.resto = this.storeProvider.getCurrent();
    if(this.resto.closedDays){
        this.dateMulti = this.resto.closedDays;
    }
    if(this.resto.availability==undefined){
        this.resto.availability = true;
    }
  }
  saveCalendar(){
    if(!this.resto.availability){
      let day = moment(moment().format(), moment.ISO_8601).format("DD-MM-YYYY HH:mm");
      this.bookingProvider.getBookingsForDay(day).take(1).subscribe( bookings => {
        for(let book of bookings){
          this.bookingProvider.cancelBooking(book.id);
        }
    });
    }
    if(this.dateMulti){
        this.resto.closedDays = this.dateMulti;
        }
        for(let mom of this.resto.closedDays){
          let day = moment(mom, moment.ISO_8601).format("DD-MM-YYYY HH:mm");
          this.bookingProvider.getBookingsForDay(day).take(1).subscribe( bookings => {
            for(let book of bookings){
              this.bookingProvider.cancelBooking(book.id);
            }
          });
        }
        this.storeProvider.update(this.resto);
        let toast = this.toastCtrl.create({
            message: 'Cambios Guardados!',
            duration: 3000,
            position: 'middle'
          });
          toast.present();
  }
}
