import { Component } from '@angular/core';
import { NavController, ModalController,ActionSheetController } from 'ionic-angular';
import { Store } from '../../models/store';
import { StoreProvider } from '../../providers/store/store';
import { CalendarComponentOptions } from 'ion2-calendar'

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
    public actionSheetCtrl: ActionSheetController) {
    // get data from firebase
    this.resto = this.storeProvider.getCurrent();
    if(this.resto.closedDays){
        this.dateMulti = this.resto.closedDays;
    }
    if(!this.resto.availability){
        this.resto.availability = true;
    }
  }
  saveCalendar(){

    if(this.resto.closedDays){
        this.resto.closedDays = this.dateMulti;
        }
        this.storeProvider.update(this.resto);
  }
}
