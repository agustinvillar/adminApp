import { Injectable } from '@angular/core';
import moment from 'moment';
import { Store } from '../../models/store';
import { AngularFirestore } from 'angularfire2/firestore';
import firebase from 'firebase';
import { BookingProvider } from '../booking/booking';
import { Events } from 'ionic-angular';
import { GeneralProvider } from '../API/general/general';
/*
  Generated class for the ChatProvider provider.

  See https://angular.io/guide/dependency-injection for more info on providers
  and Angular DI.
*/
@Injectable()
export class CommonCodeProvider {


  constructor(public afs: AngularFirestore, public bookingProvider: BookingProvider,
    public events: Events, public generalProvider: GeneralProvider) {

  }

  checkIfTodayIsClosedDayCalendar(store) {
    let now = moment(moment(), 'YYYY-MM-DD HH:mm');
    if (store.closedDays && store.closedDays.length != 0) {
      for (let mom of store.closedDays) {
        if (now.format("YYYY-MM-DD") == moment(mom.day).format("YYYY-MM-DD")) {
          return false;
        }
      }
    }
    return true;
  }

  storeIsOpen(store,time) {
    if (!store.open24Hours && (!store.availability || !this.checkIfDateIsValid(store, time))) {
        return false;
      }
      if (store.open24Hours) {
        return true;
      }
  }

  checkIfDateIsWithinStoreTime(store, date){
    let now = moment(date, 'YYYY-MM-DD');
    let nowFormat = now.format('YYYY-MM-DD');
    let nowFormatWithHour = now.format('YYYY-MM-DD HH:mm');
    let storeOpen;
    let storeCloses;
    let openFormatted; 
    let closesFormatted;
    if(store.open24Hours){
      return true;
    }else if(!store.secondShift){
      storeOpen = moment(nowFormat+" "+store.open, 'YYYY-MM-DD HH:mm');
      storeCloses = moment(nowFormat+" "+store.closes, 'YYYY-MM-DD HH:mm');
      if(store.closes < store.open){
        storeCloses.add(1, 'day');
      }
      openFormatted = storeOpen.format('YYYY-MM-DD HH:mm'); 
      closesFormatted = storeCloses.format('YYYY-MM-DD HH:mm'); 
      if(nowFormatWithHour>openFormatted &&nowFormatWithHour<closesFormatted){
        return true;
      }
    }else{
      storeOpen = moment(nowFormat+" "+store.secondOpen, 'YYYY-MM-DD HH:mm');
      storeCloses = moment(nowFormat+" "+store.secondCloses, 'YYYY-MM-DD HH:mm');
      if(store.closes < store.open){
        storeCloses.add(1, 'day');
      }
      openFormatted = storeOpen.format('YYYY-MM-DD HH:mm'); 
      closesFormatted = storeCloses.format('YYYY-MM-DD HH:mm'); 
      if(nowFormatWithHour>openFormatted && nowFormatWithHour<closesFormatted){
       return true;
      }
    }
    return false;
  }

  checkIfDateIsValid(store, date){
    let closedDate;
    for(let day of store.closedDays){
      closedDate = moment(day.day).format('YYYY-MM-DD')
      if(closedDate == date.format('YYYY-MM-DD')){
        return false;
      }
    }
    return this.checkIfDateIsWithinStoreTime(store, date);
  }

  assignWaiter(pstore: Store, tableNum) {
    const documentReference = this.afs.doc<Store>('stores/' + pstore.id);
    // running the transaction
    return firebase.firestore().runTransaction(t => {
      return t.get(documentReference.ref)
        .then(doc => {
          let store = doc.data();
          store.tables[tableNum - 1].hasWaiter = true;
          return this.generalProvider.getServerIncremental().then(time => {
            t.update(documentReference.ref, {
              updatedAt: time,
              tables: store.tables,
            });
          });
        });
    }).then(res => {

    },
      err => {
        throw err;
      });
  }

  concatArray(array1, array2){
    for(let item of array2){
      array1.push(item);
    }
    return array1;
  }
}
