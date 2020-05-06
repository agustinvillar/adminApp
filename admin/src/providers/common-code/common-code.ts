import { Injectable } from '@angular/core';
import moment from 'moment';
import { Store } from '../../models/store';
import { AngularFirestore } from 'angularfire2/firestore';
import firebase from 'firebase';
import { GeneralProvider } from '../API/general/general';
import { DaySchedule } from '../../models/daySchedule';
import { Events } from 'ionic-angular';
import { INTERVAL_MINUTES } from './../../providers/constants';
import { SIXTY_MINUTES } from './../../providers/constants';
/*
  Generated class for the ChatProvider provider.

  See https://angular.io/guide/dependency-injection for more info on providers
  and Angular DI.
*/
@Injectable()
export class CommonCodeProvider {

  allBadges: any;
  sundayArrayPosition = 0
  saturdayArrayPosition = 6;
  interval;

  constructor(public afs: AngularFirestore, public generalProvider: GeneralProvider, public events: Events) {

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
    return this.checkIfDateIsValid(store, time);
  }

  setAllBadges(allbadges) {
    this.allBadges = allbadges;
    this.events.publish('badges', this.allBadges)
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
    let dayOpenStatusText;
    if (day.firstOpen) {
      dayOpenStatusText = day.firstOpen + "h a " + day.firstCloses + "h";
    }
    if (day.open24Hours) {
      dayOpenStatusText = '24 Horas'
      return { text: dayOpenStatusText, status: true };
    } else if (day.secondShift) {
      storeOpen = moment(nowFormat + " " + day.secondOpen, 'YYYY-MM-DD HH:mm');
      storeCloses = moment(nowFormat + " " + day.secondCloses, 'YYYY-MM-DD HH:mm');
      if (this.checkIfIneedToAddOneDay(nowFormat, day.secondOpen, day.secondCloses) && now > storeOpen) {
        storeCloses.add(1, 'day');
      }
      openFormatted = storeOpen.format('YYYY-MM-DD HH:mm');
      closesFormatted = storeCloses.format('YYYY-MM-DD HH:mm');
      dayOpenStatusText = day.firstOpen + "h a " + day.firstCloses + "h y de " + day.secondOpen + "h a " + day.secondCloses + "h";
      if (nowFormatWithHour > openFormatted && nowFormatWithHour < closesFormatted) {
        return { text: dayOpenStatusText, status: true };
      }
    }
    storeOpen = moment(nowFormat + " " + day.firstOpen, 'YYYY-MM-DD HH:mm');
    storeCloses = moment(nowFormat + " " + day.firstCloses, 'YYYY-MM-DD HH:mm');
    zeroHourFormatted = moment(nowFormat + " " + '00:00', 'YYYY-MM-DD HH:mm').format('YYYY-MM-DD HH:mm');
    if (this.checkIfIneedToAddOneDay(nowFormat, day.firstOpen, day.firstCloses) && now > storeOpen) {
      storeCloses.add(1, 'day');
    }
    openFormatted = storeOpen.format('YYYY-MM-DD HH:mm');
    closesFormatted = storeCloses.format('YYYY-MM-DD HH:mm');
    if (nowFormatWithHour > openFormatted && nowFormatWithHour < closesFormatted) {
      return { text: dayOpenStatusText, status: true };
    } else if (nowFormatWithHour > zeroHourFormatted && nowFormatWithHour < closesFormatted) {
      return { text: dayOpenStatusText, status: false };
    }
    return { text: dayOpenStatusText, status: false };
  }

  checkIfDateIsValid(store, date) {
    let i = date.day();
    if (!store.availability) {
      return { text: 'Cerrado hoy', status: false };
    }
    if (!store.daysSchedule || !store.daysSchedule[i]) {
      return { text: 'Sin horarios', status: false };
    }
    return this.checkIfDateIsWithinStoreTime(store.daysSchedule[i], date);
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

  concatIntervalArray(array1, array2, amountOfIntervals, today) {
    let i = 0;
    while (i < array2.length && i <= amountOfIntervals &&
      (i == 0 || (moment(today + " " + array2[i].time, 'YYYY-MM-DD HH:mm').diff(moment(today + " " + array2[i - 1].time, 'YYYY-MM-DD HH:mm')) / SIXTY_MINUTES) == INTERVAL_MINUTES)) {
      array1.push(array2[i]);
      i++;
    }
    return array1;
  }

  cloneArray(array1){
    let array2 = [];
    array1.forEach( i =>{
      array2.push(i);
    })
    return array2;
  }

  getDaysArrayPos(day) {
    let i;
    switch (day) {
      case "Domingo": {
        i = 0;
        break;
      }
      case "Lunes": {
        i = 1;
        break;
      }
      case "Martes": {
        i = 2;
        break;
      }
      case "Miercoles": {
        i = 3;
        break;
      }
      case "Jueves": {
        i = 4;
        break;
      }
      case "Viernes": {
        i = 5;
        break;
      }
      case "Sabado": {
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
    throw new Error("Tipo no soportado; no se puede realizar la copia.");
  }

  validateBookingHours(restaurant: Store) {
    let day;
    let tomorrowPos;
    let tomorrow;
    let tomorrowBookMin;
    let bookQty = restaurant.bookingGuestQty && restaurant.bookingGuestQty != 0;
    for (let i = 0; i < restaurant.daysSchedule.length; i++) {
      day = restaurant.daysSchedule[i];
      tomorrow = restaurant.daysSchedule[this.getTomorrow(i)];

      if (tomorrow.bookingMinTime) {
        tomorrowBookMin = tomorrow.bookingMinTime;
      } else {
        if (tomorrow.open && tomorrow.open24Hours) {
          tomorrowBookMin = '00:00';
        }
      }
      if (day.open && !day.disableBookings) {
        if (day.bookingMinTime || day.bookingMaxTime) {
          if (!day.bookingMinTime || !day.bookingMaxTime) {
            throw 'Debe completar todos los campos o dejarlos vacíos.';
          }
          if (!bookQty && !day.bookingGuestQty) {
            throw 'Si deja la cantidad genérica de cubiertos vacía, debe especificarla para el día ' + day.name;
          }
          let now = moment().format('YYYY-MM-DD');
          let valueMin = moment(now + ' ' + day.bookingMinTime, 'YYYY-MM-DD HH:mm');
          let valueMax = moment(now + ' ' + day.bookingMaxTime, 'YYYY-MM-DD HH:mm');
          let firstOpen = moment(now + ' ' + day.firstOpen, 'YYYY-MM-DD HH:mm');
          let firstCloses = moment(now + ' ' + day.firstCloses, 'YYYY-MM-DD HH:mm');
          if (this.checkIfIneedToAddOneDay(now, day.firstOpen, day.firstCloses)) {
            firstCloses.add(1, 'days');
          }
          if (this.checkIfIneedToAddOneDay(now, day.bookingMinTime, day.bookingMaxTime)) {
            valueMax.add(1, 'days');
          }
          if (!day.open24Hours && day.secondShift) {
            let secondOpen = moment(now + ' ' + day.secondOpen, 'YYYY-MM-DD HH:mm');
            let secondCloses = moment(now + ' ' + day.secondCloses, 'YYYY-MM-DD HH:mm');
            if (this.checkIfIneedToAddOneDay(now, day.secondOpen, day.secondCloses)) {
              secondCloses.add(1, 'days');
            }
            if ((valueMin < firstOpen && valueMin < secondOpen) || (valueMax > secondCloses && valueMax > firstCloses)) {
              throw 'El horario mínimo de reserva debe estar comprendido en alguno de los dos horarios especificado para el ' + day.name + " entre: " + day.firstOpen + " y " + day.firstCloses + " o " + day.secondOpen + " y " + day.secondCloses;
            }
          } else if (!day.open24Hours) {
            if (valueMin < firstOpen || valueMax > firstCloses) {
              throw 'El horario mínimo de reserva debe estar comprendido en alguno de los dos horarios especificado para el ' + day.name + " entre: " + day.firstOpen + " y " + day.firstCloses;
            }
          }
          if (day.bookingMinTime == day.bookingMaxTime) {
            throw 'Los horarios de reserva para el ' + day.name + ' no pueden ser iguales';
          }
          if (!restaurant.stay) {
            throw 'Debe marcar una estadía promedio en mesa antes de poder definir horarios';
          }
          let diff = valueMin.diff(valueMax, 'minutes');
          if (valueMax.diff(valueMin, 'minutes') < restaurant.stay) {
            throw 'La diferencia entre los horarios para el ' + day.name + ' tiene que ser mayor a la estadía promedio en mesa';
          }
          if (day.bookingMinTime > day.bookingMaxTime && (tomorrowBookMin && day.bookingMaxTime >= tomorrowBookMin)) {
            throw 'El horario máximo de reserva para el ' + day.name + ' ' + day.bookingMaxTime + ' se superpone con el horario mínimo de reservas del ' + tomorrow.name + ' ' + tomorrowBookMin;
          }
        }
      }
    }
  }

  public validateForm(restaurant) {
    let flag = false;
    let day;
    let pos;
    let yesterday;
    let firstOpen;
    let now = moment().format('YYYY-MM-DD');
    for (let i = 0; i < restaurant.daysSchedule.length; i++) {
      day = restaurant.daysSchedule[i];
      if (day.open) {
        flag = true;
        if (!day.open24Hours) {
          if ((!day.firstOpen || !day.firstCloses)) {
            throw 'Marco el ' + day.name + ' como abierto pero no completo sus horarios';
          }
          if (!day.firstOpen) {
            throw 'El horario de apertura del ' + day.name + ' no es valido';
          }
          if (!day.firstCloses) {
            throw 'El horario de cierre del ' + day.name + ' no es valido';
          }
          if (day.firstCloses == day.firstOpen) {
            throw 'El horario de cierre del ' + day.name + ' no puede ser igual al horario de apertura';
          }
          firstOpen = moment(now + ' ' + day.firstOpen, 'YYYY-MM-DD HH:mm');
          let firstCloses = moment(now + ' ' + day.firstCloses, 'YYYY-MM-DD HH:mm');
          if (day.secondShift) {
            if ((!day.secondOpen || !day.secondCloses)) {
              throw 'Marcó un segundo horario para el ' + day.name + ' pero no completó sus horarios';
            }
            if (!day.secondOpen) {
              throw 'El segundo horario de apertura del ' + day.name + ' no es válido';
            }
            if (!day.secondCloses) {
              throw 'El segundo horario de cierre del ' + day.name + ' no es válido';
            }
            if (day.firstCloses > day.secondOpen) {
              throw 'Su segundo horario del ' + day.name + ' corresponde al dia siguiente, por favor carguelo en el siguiente día';
            }
            if (day.secondCloses == day.secondOpen) {
              throw 'El segundo horario  de cierre del ' + day.name + ' no puede ser igual al horario de apertura';
            }
            let secondOpen = moment(now + ' ' + day.secondOpen, 'YYYY-MM-DD HH:mm');
            let secondCloses = moment(now + ' ' + day.secondCloses, 'YYYY-MM-DD HH:mm');
            if (this.checkIfIneedToAddOneDay(now, day.secondOpen, day.secondCloses)) {
              secondCloses.add(1, 'day');
            }
            if (secondOpen < firstCloses) {
              throw "El segundo horario de apertura para el " + day.name + " no puede estar antes del primer horario de cierre"
            }
          }
        }
        pos = this.getYesterday(i);
        if (day.open24Hours) {
          firstOpen = moment(now + ' ' + "00:00", 'YYYY-MM-DD HH:mm');
        }
        yesterday = restaurant.daysSchedule[pos];
        if (!yesterday.open24Hours && yesterday.open && yesterday.firstCloses) {
          let prevDayFirstCloses;
          if (yesterday.firstCloses < yesterday.firstOpen) {
            prevDayFirstCloses = moment(now + ' ' + yesterday.firstCloses, 'YYYY-MM-DD HH:mm');
          } else {
            prevDayFirstCloses = moment(now + ' ' + yesterday.firstCloses, 'YYYY-MM-DD HH:mm').subtract(1, 'day');
          }
          let prevDaySecondCloses;
          if (yesterday.secondCloses) {
            if (yesterday.secondCloses < yesterday.secondOpen) {
              prevDaySecondCloses = moment(now + ' ' + yesterday.secondCloses, 'YYYY-MM-DD HH:mm');
            } else {
              prevDaySecondCloses = moment(now + ' ' + yesterday.secondCloses, 'YYYY-MM-DD HH:mm').subtract(1, 'day');
            }
            if (firstOpen < prevDaySecondCloses) {
              throw 'El horario de apertura (' + firstOpen.format("HH:mm") + ') del ' + day.name + ' no debe ser menor ni igual al horario de cierre (' + prevDaySecondCloses.format("HH:mm") + ') del ' + yesterday.name;
            }
          } else if (firstOpen < prevDayFirstCloses) {
            throw 'El horario de apertura (' + firstOpen.format("HH:mm") + ') del ' + day.name + ' no debe ser menor ni igual al horario de cierre (' + prevDayFirstCloses.format("HH:mm") + ') del ' + yesterday.name;
          }
        }
      }
    }
    if (!flag) {
      throw 'Debe marcar algun día como abierto';
    }
  }

  getTomorrow(num) {
    if (num == this.saturdayArrayPosition) {
      return this.sundayArrayPosition;
    }
    return num + 1;
  }

  getYesterday(num) {
    if (num == this.sundayArrayPosition) {
      return this.saturdayArrayPosition;
    }
    return num - 1;
  }

  checkIfIneedToAddOneDay(now, firstDate, secondDate) {
    let diff = moment(now + " " + firstDate, 'YYYY-MM-DD HH:mm').add(1, 'day').diff(moment(now + " " + secondDate, 'YYYY-MM-DD HH:mm'), 'hours');
    return secondDate < firstDate || diff > 24
  }

  capitalize(string) {
    return string.charAt(0).toUpperCase() + string.slice(1);
  }

  setTimeOut(callback, delay) {
    var dateNow = Date.now,
      requestAnimation = window.requestAnimationFrame,
      start = dateNow(),
      stop,
      timeoutFunc = function() {
        dateNow() - start < delay ? stop || requestAnimation(timeoutFunc) : callback()
      };
    requestAnimation(timeoutFunc);
    return {
      clear: function() { stop = 1 }
    }
  }

  setInterval(callback, delay) {
    var dateNow = Date.now,
      requestAnimation = window.requestAnimationFrame,
      start = dateNow(),
      stop,
      intervalFunc = function() {
        dateNow() - start < delay || (start += delay, callback());
        stop || requestAnimation(intervalFunc)
      }
    requestAnimation(intervalFunc);
    return {
      clear: function() { stop = 1 }
    }
  }

}
