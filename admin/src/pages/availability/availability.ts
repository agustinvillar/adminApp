import { Component } from '@angular/core';
import { NavController, ModalController,ActionSheetController, ToastController } from 'ionic-angular';
import { Store } from '../../models/store';
import { StoreProvider } from '../../providers/store/store';
import { CalendarComponentOptions, DayConfig } from 'ion2-calendar'
import { BookingProvider } from '../../providers/booking/booking';
import moment from 'moment';
import { ClosedDay } from '../../models/closedDay';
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
    pickMode: 'multi',
    weekdays: ['D', 'L', 'M', 'M', 'J', 'V', 'S'],
    showMonthPicker:false,
    from: new Date()
  };

  constructor(public nav: NavController,  public modalCtrl: ModalController, public storeProvider: StoreProvider,
    public toastCtrl: ToastController, public actionSheetCtrl: ActionSheetController, private bookingProvider: BookingProvider) {
    // get data from firebase
    
    this.resto = this.storeProvider.getCurrent();
    
    if(this.resto.closedDays){
      
        this.dateMulti = this.simplifyArray();
    }
    if(this.resto.availability==undefined){
        this.resto.availability = true;
    }


    let today = moment();
    let currentYear = today.year();
    let currentMonth = today.month()+1;
    let nextMonth = currentMonth+1;
    let firstDayNextmonth = moment(currentYear+"-"+nextMonth+"-"+1);
    let lastDayOfNextMonth = firstDayNextmonth.add(1, 'months').date(1).subtract('days', 1);
    this.optionsMulti.to = new Date(lastDayOfNextMonth.format("YYYY-MM-DD"));

  }


  simplifyArray(){
    let newArray:string[] = [];
    console.log("mi resto array", this.resto.closedDays);
    for(let day of this.resto.closedDays){

      newArray.push(day.day);
    }
    console.log("mi new date", newArray);
    return newArray;
  }

  transformArray(){

    let newArray = new Array<ClosedDay>();
    let flag = false;

    for(let day of this.dateMulti){
      flag = false;
      for(let data of this.resto.closedDays){
        if(moment(data.day).format("YYYY-MM-DD")==moment(day).format("YYYY-MM-DD")){

          newArray.push(data);
          flag = true;
        }
      }
      if(!flag){

        newArray.push({
        day:day,
        generated:false,
      })
        
      }
    }

    console.log(this.resto.closedDays.filter(o => this.dateMulti.some((e) => moment(o.day) == moment(e) )));
    console.log(newArray);
    return newArray;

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
        this.resto.closedDays = this.transformArray();
        }
        for(let mom of this.resto.closedDays){
          let day = moment(mom.day, moment.ISO_8601).format("DD-MM-YYYY HH:mm");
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
