import { Injectable } from '@angular/core';
import moment from 'moment';
import { BookingsCalendar } from '../../models/bookingsCalendar';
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
  private endDate;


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

  resetEndDate() {
    this.endDate = null;
  }

  getEndDate() {
    return this.endDate;
  }


  checkIfDateIsWithinStoreTime(store, date) {
    var endTime = moment(store.closes, "YYYY-MM-DD HH:mm");
    var startTime = moment(store.open, "YYYY-MM-DD HH:mm");
    if (!store.openTableMargin) {
      store.openTableMargin = 60;
    }
    date.add(store.stay, 'minutes');
    var resultOpen2 = -1;
    var resultEnd2 = -1;
    if (store.secondShift) {
      var endTime2 = moment(store.secondCloses, "hh:mm");
      var startTime2 = moment(store.secondOpen, "hh:mm");

      var maxTime2 = endTime2.subtract(store.openTableMargin, 'minutes');
      resultOpen2 = date.diff(startTime2, 'minutes', true);
      resultEnd2 = maxTime2.diff(date, 'minutes', true);

      if (store.secondCloses < store.secondOpen) {
        endTime2.add(1, 'day');
      }
    }
    if (store.closes < store.open) {
      endTime.add(1, 'day');
    }

    var maxTime = endTime.subtract(store.openTableMargin, 'minutes');
    var resultOpen = date.diff(startTime, 'minutes', true);
    var resultEnd = maxTime.diff(date, 'minutes', true);

    return (resultOpen > 0 && resultEnd > 0) || (resultOpen2 > 0 && resultEnd2 > 0);
  }

  checkIfDateIsValid(store, date) {
    let closedDate;
    if (store.closedDays && store.closedDays.length != 0) {
      for (let day of store.closedDays) {
        closedDate = moment(day.day).format('YYYY-MM-DD')
        if (closedDate == date.format('YYYY-MM-DD')) {
          return false;
        }
      }
    }
    return this.checkIfDateIsWithinStoreTime(store, date);
  }

  occuppyTransaction(pstore, tableNum, tableNum2, busy, incremental) {
    const documentReference = this.afs.doc<Store>('stores/' + pstore.id);
    // running the transaction
    return firebase.firestore().runTransaction(t => {
      return t.get(documentReference.ref)
        .then(doc => {
          let store = doc.data();
          if (tableNum2) {
            store.tables[tableNum - 1].isBusy = busy;
            store.tables[tableNum - 1].hasMovement = busy;
            store.tables[tableNum - 1].hasWaiter = store.tables[tableNum2 - 1].hasWaiter;
            store.tables[tableNum2 - 1].isBusy = !busy;
            store.tables[tableNum2 - 1].hasMovement = !busy;
            store.tables[tableNum2 - 1].hasWaiter = false;
          } else {
            store.tables[tableNum - 1].isBusy = busy;
            store.tables[tableNum - 1].hasMovement = false;
          }
          t.update(documentReference.ref, {
            updatedAt: incremental,
            tables: store.tables,
          });
        });
    });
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
}
