import { Injectable } from '@angular/core';
import moment from 'moment';
import { Store } from '../../models/store';
import { AngularFirestore } from 'angularfire2/firestore';
import firebase from 'firebase';
import { BookingProvider } from '../booking/booking';
import { Events } from 'ionic-angular';
import { GeneralProvider } from '../API/general/general';
import { DaySchedule } from '../../models/daySchedule';
/*
  Generated class for the ChatProvider provider.

  See https://angular.io/guide/dependency-injection for more info on providers
  and Angular DI.
*/
@Injectable()
export class CommonCodeProvider {
  dayOpenStatusText: any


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

  storeIsOpen(store, time) {
    time = moment(time, 'YYYY-MM-DD HH:mm');
    this.dayOpenStatusText = false;
    return store.availability && this.checkIfDateIsValid(store, time);
  }

  checkIfDateIsWithinStoreTime(day: DaySchedule, date) {
    let now = moment(date, 'YYYY-MM-DD');
    let nowFormat = now.format('YYYY-MM-DD');
    let nowFormatWithHour = now.format('YYYY-MM-DD HH:mm');
    let storeOpen;
    let storeCloses;
    let openFormatted;
    let closesFormatted;
    let zeroHourFormatted;
    if (day.firstOpen) {
      this.dayOpenStatusText = day.firstOpen + "h a " + day.firstCloses + "h";
    }
    if (day.open24Hours) {
      this.dayOpenStatusText = '24 Horas'
      return this.dayOpenStatusText;
    } else if (day.secondShift) {
      storeOpen = moment(nowFormat + " " + day.secondOpen, 'YYYY-MM-DD HH:mm');
      storeCloses = moment(nowFormat + " " + day.secondCloses, 'YYYY-MM-DD HH:mm');
      if (day.firstCloses < day.firstOpen && now > storeOpen) {
        storeCloses.add(1, 'day');
      }
      openFormatted = storeOpen.format('YYYY-MM-DD HH:mm');
      closesFormatted = storeCloses.format('YYYY-MM-DD HH:mm');
      this.dayOpenStatusText = day.firstOpen + "h a " + day.firstCloses + "h y de " + day.secondOpen + "h a " + day.secondCloses + "h";
      if (nowFormatWithHour > openFormatted && nowFormatWithHour < closesFormatted) {
        return this.dayOpenStatusText;
      }
    }
    storeOpen = moment(nowFormat + " " + day.firstOpen, 'YYYY-MM-DD HH:mm');
    storeCloses = moment(nowFormat + " " + day.firstCloses, 'YYYY-MM-DD HH:mm');
    zeroHourFormatted = moment(nowFormat + " " + '00:00', 'YYYY-MM-DD HH:mm').format('YYYY-MM-DD HH:mm');
    if (day.firstCloses < day.firstOpen && now > storeOpen) {
      storeCloses.add(1, 'day');
    }
    openFormatted = storeOpen.format('YYYY-MM-DD HH:mm');
    closesFormatted = storeCloses.format('YYYY-MM-DD HH:mm');
    if (nowFormatWithHour > openFormatted && nowFormatWithHour < closesFormatted) {
      return this.dayOpenStatusText;
    } else if (nowFormatWithHour > zeroHourFormatted && nowFormatWithHour < closesFormatted) {
      return this.dayOpenStatusText;
    }
    return false;
  }

  getText() {
    return this.dayOpenStatusText;
  }

  checkIfDateIsValid(store, date) {
    if (store.closedDays && store.closedDays.length != 0) {
      for (let mom of store.closedDays) {
        if (date.format("YYYY-MM-DD") == moment(mom.day).format("YYYY-MM-DD")) {
          this.dayOpenStatusText = 'El restaurante esta errado por hoy';
          return false;
        }
      }
    }
    let i = date.day();
    if (!store.daysSchedule || !store.daysSchedule[i - 1]) {
      this.dayOpenStatusText = 'El restaurante esta errado por hoy';
      return false;
    }
    return this.checkIfDateIsWithinStoreTime(store.daysSchedule[i - 1], date);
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

  concatArray(array1, array2) {
    for (let item of array2) {
      array1.push(item);
    }
    return array1;
  }

  getDaysArrayPos(day) {
    let i;
    switch (day) {
      case "Lunes": {
        i = 0;
        break;
      }
      case "Martes": {
        i = 1;
        break;
      }
      case "Miercoles": {
        i = 2;
        break;
      }
      case "Jueves": {
        i = 3;
        break;
      }
      case "Viernes": {
        i = 4;
        break;
      }
      case "Sabado": {
        i = 5;
        break;
      }
      case "Domingo": {
        i = 6;
        break;
      }
    }
    return i;
  }

  deepCopy(obj) {
    var copy;
    // Handle the 3 simple types, and null or undefined
    if (null == obj || "object" != typeof obj) return obj;

    // Handle Date
    if (obj instanceof Date) {
      copy = new Date();
      copy.setTime(obj.getTime());
      return copy;
    }

    // Handle Array
    if (obj instanceof Array) {
      copy = [];
      for (var i = 0, len = obj.length; i < len; i++) {
        copy[i] = this.deepCopy(obj[i]);
      }
      return copy;
    }

    // Handle Object
    if (obj instanceof Object) {
      copy = {};
      for (var attr in obj) {
        if (obj.hasOwnProperty(attr)) copy[attr] = this.deepCopy(obj[attr]);
      }
      return copy;
    }
    throw new Error("Unable to copy obj! Its type isn't supported.");
  }
  
}
