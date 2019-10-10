import { SettingProvider } from './../../providers/setting/setting';
import { Component } from '@angular/core';
import {ToastController, LoadingController, ModalController, NavController, Events } from 'ionic-angular';
import { Store } from '../../models/store';
import { StoreProvider } from '../../providers/store/store';
import { CalendarComponentOptions } from 'ion2-calendar'
import { BookingProvider } from '../../providers/booking/booking';
import moment from 'moment';
import { ClosedDay } from '../../models/closedDay';
import { mercadoPago } from '../../app/app.module';
import { ModalreasonsPage } from '../modalreasons/modalreasons';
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

  constructor(public storeProvider: StoreProvider,
    public toastCtrl: ToastController, public settingProvider : SettingProvider, public modalCtrl: ModalController, 
      public navCtrl: NavController, public bookingProvider: BookingProvider,public events: Events, public loadingCtrl: LoadingController) {
    // get data from firebase
    this.resto = this.storeProvider.getCurrent();
    this.storeProvider.get(this.resto.id).subscribe(res => {
      this.resto = res;
      if(this.resto.closedDays){
        this.dateMulti = this.simplifyArray();
      }else{
        this.dateMulti = [];
      }
      if(this.resto.availability==undefined){
          this.resto.availability = true;
      }
    });
    let today = moment();
    let currentYear = today.year();
    let currentMonth = today.month()+1;
    let nextMonth = currentMonth+1;
    let firstDayNextmonth = moment(currentYear+"-"+nextMonth+"-"+1);
    let lastDayOfNextMonth = firstDayNextmonth.add(1, 'months').date(1).subtract('days', 1);
    this.optionsMulti.to = new Date(lastDayOfNextMonth.format("YYYY-MM-DD"));
    this.settingProvider.checkBillingPermission(mercadoPago.store_id);
  }


  simplifyArray(){
    let newArray:string[] = [];
    for(let day of this.resto.closedDays){

      newArray.push(day.day);
    }
    return newArray;
  }

  transformArray(){
    let newArray = new Array<ClosedDay>();
    let flag = false;

    for(let day of this.dateMulti){
      flag = false;
      if(this.resto.closedDays){
        for(let data of this.resto.closedDays){
          if(moment(data.day).format("YYYY-MM-DD")==moment(day).format("YYYY-MM-DD")){
  
            newArray.push(data);
            flag = true;
          }
        }
      }
      if(!flag){

        newArray.push({
        day:day,
        generated:false,
      })
        
      }
    }
    return newArray;

  }

  saveCalendar(){
    if(!this.resto.availability){
      let modal = this.modalCtrl.create(ModalreasonsPage);
      modal.present();
    }
    else{
      if(this.dateMulti){
        this.resto.closedDays = this.transformArray();
        let loading = this.loadingCtrl.create({
          content: 'Actualizando restaurante por favor no cierre esta ventana ...'
        });
        this.events.subscribe("finishedBatch",()=>{
          // this.events.unsubscribe("finishedBatch");
          loading.dismiss();
          let toast = this.toastCtrl.create({
            message: 'Cambios Guardados!',
            duration: 3000,
            position: 'middle'
          });
          toast.present();
      });
        this.storeProvider.update(this.resto);
        loading.present();
        this.bookingProvider.setIsEditing(null, this.resto,true);
      }
  }
}
  
}
