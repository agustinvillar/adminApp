import { Component } from '@angular/core';
import { IonicPage, NavController, NavParams, ViewController } from 'ionic-angular';
import { DayConfig, CalendarComponentOptions } from 'ion2-calendar';
import { GeneralProvider } from '../../providers/API/general/general';
import { Store } from '../../models/store';
import moment from 'moment';
import { StoreProvider } from '../../providers/store/store';
import { LoadingProvider } from '../../providers/loading/loading';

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
    pickMode: 'multi'
  };
  restaurant: Store;

  constructor(public navCtrl: NavController, public navParams: NavParams,
    private storeProvider: StoreProvider, public viewCtrl: ViewController,
    private loadingProvider: LoadingProvider) {
    this.restaurant = this.storeProvider.getCurrent();
    this.getCalendar();
  }

  ionViewDidLoad() {
    // console.log('ionViewDidLoad ModalCalendarPage');
  }

  getCalendar() {
    this.dateMulti = [];
    if (this.restaurant.closedDaysCalendar) {
      for (let day of this.restaurant.closedDaysCalendar) {
        this.dateMulti.push(day);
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
    this.loadingProvider.present('guardando...');
    this.saveArray();
    this.storeProvider.checkIfBookingsAreStillValid(this.restaurant, 'El restaurante cerrará').then(res=>{
      this.storeProvider.updateCalendar(this.restaurant).then(res => {
        this.loadingProvider.dismiss();
        this.dismiss();
      })
    },err=>{
      this.loadingProvider.dismiss();
    })
  }

}
