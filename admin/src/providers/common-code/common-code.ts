import { Injectable } from "@angular/core";
import moment from "moment";
import { Store } from "../../models/store";
import { AngularFirestore } from "angularfire2/firestore";
import firebase from "firebase";
import { GeneralProvider } from "../API/general/general";
import { Events } from "ionic-angular";
import {
  INTERVAL_MINUTES,
  ZERO_HOURS,
  TWENTY_FOUR,
  RESIZED_IMG_FOLDER,
} from "./../../providers/constants";
import { Order } from "../../models/order";
import * as Enums from "../../app/enums";
import { firebaseConfig } from "../../app/app.module";
import Swal, { SweetAlertResult } from "sweetalert2";
import { LoadingProvider } from "../loading/loading";
import { AdminTableOrder } from "../../models/adminTableOrder";
import { CartItem } from "../../models/cart-item";

@Injectable()
export class CommonCodeProvider {
  readonly STORAGE_URL =
    "https://firebasestorage.googleapis.com/v0/b/" +
    firebaseConfig.storageBucket +
    "/o/";

  sundayArrayPosition = 0;
  saturdayArrayPosition = 6;
  interval;
  zeroMoment = this.buildDateFromMoment(moment(), ZERO_HOURS);
  midnightMoment = this.buildDateFromMoment(moment(), TWENTY_FOUR);
  userName:string;

  constructor(
    public afs: AngularFirestore,
    public generalProvider: GeneralProvider,
    public events: Events,
    public loadingProvider: LoadingProvider
  ) {}


  init(userName){
    this.userName=userName;
  }

  assignWaiter(pstore: Store, tableNum) {
    const documentReference = this.afs.doc<Store>("stores/" + pstore.id);
    // running the transaction
    return firebase
      .firestore()
      .runTransaction((t) => {
        return t.get(documentReference.ref).then((doc) => {
          let store = doc.data();
          let table = store.tables.find((t) => {
            return t.numberId == tableNum;
          });
          table.hasWaiter = true;
          return this.generalProvider.getServerIncremental().then((time) => {
            t.update(documentReference.ref, {
              updatedAt: time,
              tables: store.tables,
            });
          });
        });
      })
      .then(
        (res) => {},
        (err) => {
          throw err;
        }
      );
  }

  checkIfTodayIsClosedDayCalendar(store) {
    let now = this.generalProvider.getCalculatedTime();
    if (store.closedDays && store.closedDays.length != 0) {
      for (let mom of store.closedDays) {
        if (now.format("YYYY-MM-DD") == moment(mom.day).format("YYYY-MM-DD")) {
          return false;
        }
      }
    }
    return true;
  }

  //Moment management

  //moment builders

  buildDate(yearMonthDay, hour) {
    return moment(yearMonthDay + " " + hour, "YYYY-MM-DD HH:mm");
  }

  buildDateFromMoment(yearMonthDay, hour) {
    return moment(
      yearMonthDay.format("YYYY-MM-DD") + " " + hour,
      "YYYY-MM-DD HH:mm"
    );
  }

  buildDateFormatted(yearMonthDay, hour) {
    return moment(yearMonthDay + " " + hour, "YYYY-MM-DD HH:mm").format(
      "YYYY-MM-DD HH:mm"
    );
  }

  buildDateFormattedFromMoment(yearMonthDay, hour) {
    return moment(
      yearMonthDay.format("YYYY-MM-DD") + " " + hour,
      "YYYY-MM-DD HH:mm"
    ).format("YYYY-MM-DD HH:mm");
  }

  //moment formatters

  formatDateYYYYMMDD(date) {
    return moment(date).format("YYYY-MM-DD HH:mm");
  }

  formatDateYYYYMMDDHHmm(date) {
    return moment(date).format("YYYY-MM-DD HH:mm");
  }

  formatDateHmm(date) {
    return moment(date).format("HH:mm");
  }

  addDayIfNeccesary(date1, date2) {
    if (date2 < date1) {
      return date2.add(1, "days");
    }
    return date2;
  }

  buildTimeText(open, closes, secondOpen, secondCloses) {
    let text = "24 Horas";
    if (open != this.zeroMoment && closes != this.midnightMoment) {
      text = this.formatDateHmm(open) + " a " + this.formatDateHmm(closes);

      if (secondOpen) {
        text +=
          " y de " +
          this.formatDateHmm(secondOpen) +
          " a " +
          this.formatDateHmm(secondCloses);
      }
    }
    return text;
  }

  checkShift(store, now) {
    let daySchedule = store.daysSchedule[now.day()];
    let open = this.buildDateFromMoment(now, daySchedule.open);
    let closes = this.addDayIfNeccesary(
      open,
      this.buildDateFromMoment(now, daySchedule.closes)
    );
    let secondOpen;
    let secondCloses;
    if (daySchedule.open) {
      if (daySchedule.open24Hours) {
        return {
          open: this.zeroMoment,
          closes: this.midnightMoment,
          secondOpen: null,
          secondCloses: null,
          currentOpen: this.generalProvider
            .getCalculatedTime()
            .subtract(12, "hours"),
          currentCloses: this.generalProvider
            .getCalculatedTime()
            .add(12, "hours"),
        };
      }
      open = this.buildDateFromMoment(now, daySchedule.firstOpen);
      closes = this.buildDateFromMoment(now, daySchedule.firstCloses);
      if (daySchedule.secondShift) {
        secondOpen = this.buildDateFromMoment(now, daySchedule.secondOpen);
        secondCloses = this.addDayIfNeccesary(
          secondOpen,
          this.buildDateFromMoment(now, daySchedule.secondCloses)
        );
        if (now < secondCloses && secondOpen < now) {
          return {
            open: open,
            closes: closes,
            secondOpen: secondOpen,
            secondCloses: secondCloses,
            currentOpen: secondOpen,
            currentCloses: secondCloses,
          };
        }
        if (now < closes && now > open) {
          return {
            open: open,
            closes: closes,
            secondOpen: secondOpen,
            secondCloses: secondCloses,
            currentOpen: open,
            currentCloses: closes,
          };
        } else {
          return {
            open: open,
            closes: closes,
            secondOpen: secondOpen,
            secondCloses: secondCloses,
            currentOpen: null,
            currentCloses: null,
          };
        }
      }
      if (now < closes && now > open) {
        return {
          open: open,
          closes: closes,
          secondOpen: null,
          secondCloses: null,
          currentOpen: open,
          currentCloses: closes,
        };
      } else {
        return {
          open: open,
          closes: closes,
          secondOpen: null,
          secondCloses: null,
          currentOpen: null,
          currentCloses: null,
        };
      }
    } else {
      return {
        open: null,
        closes: null,
        secondOpen: null,
        secondCloses: null,
        currentOpen: null,
        currentCloses: null,
      };
    }
  }

  getCurrentShift(store) {
    let result = this.checkShift(
      store,
      this.generalProvider.getCalculatedTime()
    );
    let currentOpen = result.currentOpen;
    let currentCloses = result.currentCloses;
    let currentlyCloses = false;
    if (currentOpen == null) {
      currentOpen = this.generalProvider
        .getCalculatedTime()
        .subtract(12, "hours");
      currentCloses = this.generalProvider.getCalculatedTime().add(12, "hours");
      currentlyCloses = true;
    }
    return {
      open: currentOpen,
      closes: currentCloses,
      currentlyCloses: currentlyCloses,
    };
  }

  checkIfDateIsWithinStoreTime(store, date) {
    let i = date.day();
    if (
      !store.availability ||
      (store.daysSchedule &&
        store.daysSchedule[i] &&
        !store.daysSchedule[i].open)
    ) {
      return { text: "Cerrado hoy", status: false };
    }
    let checkDate = this.checkCalendar(store, date);
    if (!checkDate.status) return checkDate;

    if (!store.daysSchedule || !store.daysSchedule[i]) {
      return { text: "Sin horarios", status: false };
    }
    let result = this.checkShift(store, date);
    let text = this.buildTimeText(
      result.open,
      result.closes,
      result.secondOpen,
      result.secondCloses
    );
    return { text: text, status: result.currentOpen != null };
  }

  checkCalendar(store, date) {
    if (store.closedDaysCalendar) {
      let isDayInClosedDays = store.closedDaysCalendar.find((time) => {
        return moment(time).format("YYYY-MM-DD") == date.format("YYYY-MM-DD");
      });
      if (isDayInClosedDays)
        return { text: "Cerrado por el día", status: false };
    }
    return { text: "", status: true };
  }

  checkIfDateIsValid(store, date) {
    let i = moment(date).day();
    if (!store.availability) {
      return { text: "Cerrado hoy", status: false };
    }
    if (!store.daysSchedule || !store.daysSchedule[i]) {
      return { text: "Sin horarios", status: false };
    }
    return this.checkIfDateIsWithinStoreTime(store, date);
  }

  concatArray(array1, array2) {
    for (let item of array2) {
      array1.push(JSON.parse(JSON.stringify(item)));
    }
    return array1;
  }

  concatIntervalArray(array1, array2, amountOfIntervals, today) {
    let i = 0;
    while (
      i < array2.length &&
      i <= amountOfIntervals &&
      (i == 0 ||
        moment(today + " " + array2[i].hour, "YYYY-MM-DD HH:mm").diff(
          moment(today + " " + array2[i - 1].hour, "YYYY-MM-DD HH:mm"),
          "minutes"
        ) == INTERVAL_MINUTES)
    ) {
      array1.push(array2[i]);
      i++;
    }
    return array1;
  }

  cloneArray(array1) {
    let array2 = [];
    array1.forEach((i) => {
      array2.push(JSON.parse(JSON.stringify(i)));
    });
    return array2;
  }

  cloneObject(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  checkIfIneedToAddOneDay(open, closes) {
    return open > closes;
  }

  capitalize(string) {
    return string.charAt(0).toUpperCase() + string.slice(1);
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

  hasAdminModule(store: Store, moduleId: string): boolean {
    if (!store || !store.adminModules) return false;

    for (let i = 0; i < store.adminModules.length; i++) {
      if (store.adminModules[i].id === moduleId) return true;
    }
    return false;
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

  setTimeOut(callback, delay) {
    var dateNow = Date.now,
      requestAnimation = window.requestAnimationFrame,
      start = dateNow(),
      stop,
      timeoutFunc = function () {
        dateNow() - start < delay
          ? stop || requestAnimation(timeoutFunc)
          : callback();
      };
    requestAnimation(timeoutFunc);
    return {
      clear: function () {
        stop = 1;
      },
    };
  }

  storeIsOpen(store, time) {
    return this.checkIfDateIsValid(store, time);
  }

  validateBookingHours(restaurant: Store) {
    let day;
    let tomorrowPos;
    let tomorrow;
    let tomorrowBookMin;
    let enteredOnce = false;
    let bookQty = restaurant.bookingGuestQty && restaurant.bookingGuestQty != 0;
    for (let i = 0; i < restaurant.daysSchedule.length; i++) {
      day = restaurant.daysSchedule[i];
      tomorrow = restaurant.daysSchedule[this.getTomorrow(i)];

      if (tomorrow.bookingMinTime) {
        tomorrowBookMin = tomorrow.bookingMinTime;
      } else {
        if (tomorrow.open && tomorrow.open24Hours) {
          tomorrowBookMin = "00:00";
        }
      }
      if (day.open) {
        if (!day.disableBookings) {
          enteredOnce = true;
          if (day.bookingMinTime || day.bookingMaxTime) {
            if (!day.bookingMinTime || !day.bookingMaxTime) {
              throw "Debe completar todos los campos o dejarlos vacíos.";
            }
            if (!bookQty && !day.bookingGuestQty) {
              throw (
                "Si deja la cantidad genérica de cubiertos vacía, debe especificarla para el día " +
                day.name
              );
            }
            let now = this.generalProvider
              .getCalculatedTime()
              .format("YYYY-MM-DD");
            let valueMin = moment(
              now + " " + day.bookingMinTime,
              "YYYY-MM-DD HH:mm"
            );
            let valueMax = moment(
              now + " " + day.bookingMaxTime,
              "YYYY-MM-DD HH:mm"
            );
            let firstOpen = moment(
              now + " " + day.firstOpen,
              "YYYY-MM-DD HH:mm"
            );
            let firstCloses = moment(
              now + " " + day.firstCloses,
              "YYYY-MM-DD HH:mm"
            );
            if (this.checkIfIneedToAddOneDay(day.firstOpen, day.firstCloses)) {
              firstCloses.add(1, "days");
            }
            if (
              this.checkIfIneedToAddOneDay(
                day.bookingMinTime,
                day.bookingMaxTime
              )
            ) {
              valueMax.add(1, "days");
            }
            if (!day.open24Hours && day.secondShift) {
              let secondOpen = moment(
                now + " " + day.secondOpen,
                "YYYY-MM-DD HH:mm"
              );
              let secondCloses = moment(
                now + " " + day.secondCloses,
                "YYYY-MM-DD HH:mm"
              );
              if (
                this.checkIfIneedToAddOneDay(day.secondOpen, day.secondCloses)
              ) {
                secondCloses.add(1, "days");
              }
              if (
                (valueMin < firstOpen && valueMin < secondOpen) ||
                (valueMax > secondCloses && valueMax > firstCloses)
              ) {
                throw (
                  "El horario mínimo de reserva debe estar comprendido en alguno de los dos horarios especificado para el " +
                  day.name +
                  " entre: " +
                  day.firstOpen +
                  " y " +
                  day.firstCloses +
                  " o " +
                  day.secondOpen +
                  " y " +
                  day.secondCloses
                );
              }
            } else if (!day.open24Hours) {
              if (valueMin < firstOpen || valueMax > firstCloses) {
                throw (
                  "El horario mínimo de reserva debe estar comprendido en alguno de los dos horarios especificado para el " +
                  day.name +
                  " entre: " +
                  day.firstOpen +
                  " y " +
                  day.firstCloses
                );
              }
            }
            if (day.bookingMinTime == day.bookingMaxTime) {
              throw (
                "Los horarios de reserva para el " +
                day.name +
                " no pueden ser iguales"
              );
            }
            if (!restaurant.stay) {
              throw "Debe marcar una estadía promedio en mesa antes de poder definir horarios";
            }
            let diff = valueMin.diff(valueMax, "minutes");
            if (valueMax.diff(valueMin, "minutes") < restaurant.stay) {
              throw (
                "La diferencia entre los horarios para el " +
                day.name +
                " tiene que ser mayor a la estadía promedio en mesa"
              );
            }
            if (
              day.bookingMinTime > day.bookingMaxTime &&
              tomorrowBookMin &&
              day.bookingMaxTime >= tomorrowBookMin
            ) {
              throw (
                "El horario máximo de reserva para el " +
                day.name +
                " " +
                day.bookingMaxTime +
                " se superpone con el horario mínimo de reservas del " +
                tomorrow.name +
                " " +
                tomorrowBookMin
              );
            }
          }
        }
      }
    }
    if (!enteredOnce) throw "Debe habilitar las reservas para al menos un día";
  }

  public validateForm(restaurant) {
    let flag = false;
    let day;
    let pos;
    let yesterday;
    let firstOpen;
    let now = this.generalProvider.getCalculatedTime().format("YYYY-MM-DD");
    for (let i = 0; i < restaurant.daysSchedule.length; i++) {
      day = restaurant.daysSchedule[i];
      if (day.open) {
        flag = true;
        if (!day.open24Hours) {
          if (!day.firstOpen || !day.firstCloses) {
            throw (
              "Marco el " +
              day.name +
              " como abierto pero no completo sus horarios"
            );
          }
          if (!day.firstOpen) {
            throw "El horario de apertura del " + day.name + " no es valido";
          }
          if (!day.firstCloses) {
            throw "El horario de cierre del " + day.name + " no es valido";
          }
          if (day.firstCloses == day.firstOpen) {
            throw (
              "El horario de cierre del " +
              day.name +
              " no puede ser igual al horario de apertura"
            );
          }
          firstOpen = moment(now + " " + day.firstOpen, "YYYY-MM-DD HH:mm");
          let firstCloses = moment(
            now + " " + day.firstCloses,
            "YYYY-MM-DD HH:mm"
          );
          if (day.secondShift) {
            if (!day.secondOpen || !day.secondCloses) {
              throw (
                "Marcó un segundo horario para el " +
                day.name +
                " pero no completó sus horarios"
              );
            }
            if (!day.secondOpen) {
              throw (
                "El segundo horario de apertura del " +
                day.name +
                " no es válido"
              );
            }
            if (!day.secondCloses) {
              throw (
                "El segundo horario de cierre del " + day.name + " no es válido"
              );
            }
            if (day.firstCloses > day.secondOpen) {
              throw (
                "Su segundo horario del " +
                day.name +
                " corresponde al dia siguiente, por favor carguelo en el siguiente día"
              );
            }
            if (day.secondCloses == day.secondOpen) {
              throw (
                "El segundo horario  de cierre del " +
                day.name +
                " no puede ser igual al horario de apertura"
              );
            }
            let secondOpen = moment(
              now + " " + day.secondOpen,
              "YYYY-MM-DD HH:mm"
            );
            let secondCloses = moment(
              now + " " + day.secondCloses,
              "YYYY-MM-DD HH:mm"
            );
            if (
              this.checkIfIneedToAddOneDay(day.secondOpen, day.secondCloses)
            ) {
              secondCloses.add(1, "day");
            }
            if (secondOpen < firstCloses) {
              throw (
                "El segundo horario de apertura para el " +
                day.name +
                " no puede estar antes del primer horario de cierre"
              );
            }
          }
        }
        pos = this.getYesterday(i);
        if (day.open24Hours) {
          firstOpen = moment(now + " " + "00:00", "YYYY-MM-DD HH:mm");
        }
        yesterday = restaurant.daysSchedule[pos];
        if (!yesterday.open24Hours && yesterday.open && yesterday.firstCloses) {
          let prevDayFirstCloses;
          if (yesterday.firstCloses < yesterday.firstOpen) {
            prevDayFirstCloses = moment(
              now + " " + yesterday.firstCloses,
              "YYYY-MM-DD HH:mm"
            );
          } else {
            prevDayFirstCloses = moment(
              now + " " + yesterday.firstCloses,
              "YYYY-MM-DD HH:mm"
            ).subtract(1, "day");
          }
          let prevDaySecondCloses;
          if (yesterday.secondCloses) {
            if (yesterday.secondCloses < yesterday.secondOpen) {
              prevDaySecondCloses = moment(
                now + " " + yesterday.secondCloses,
                "YYYY-MM-DD HH:mm"
              );
            } else {
              prevDaySecondCloses = moment(
                now + " " + yesterday.secondCloses,
                "YYYY-MM-DD HH:mm"
              ).subtract(1, "day");
            }
            if (firstOpen <= prevDaySecondCloses) {
              throw (
                "El horario de apertura (" +
                firstOpen.format("HH:mm") +
                ") del " +
                day.name +
                " no debe ser menor ni igual al horario de cierre (" +
                prevDaySecondCloses.format("HH:mm") +
                ") del " +
                yesterday.name
              );
            }
          } else if (firstOpen <= prevDayFirstCloses) {
            throw (
              "El horario de apertura (" +
              firstOpen.format("HH:mm") +
              ") del " +
              day.name +
              " no debe ser menor ni igual al horario de cierre (" +
              prevDayFirstCloses.format("HH:mm") +
              ") del " +
              yesterday.name
            );
          }
        }
      }
    }
    if (!flag) {
      throw "Debe marcar algun día como abierto";
    }
  }

  orderTaken(order: Order) {
    return (
      order.status == Enums.orderStatus.Servido ||
      order.status == Enums.orderStatus.Preparando ||
      (order.status == Enums.orderStatus.Cancelado &&
        order.cancelSource == Enums.cancelSource.system)
    );
  }

  cancelPendingOrders(orders) {
    for (let order of orders) {
      if (
        order.status == Enums.orderStatus.Servido ||
        order.status == Enums.orderStatus.Preparando
      ) {
        if (order.status == Enums.orderStatus.Preparando) {
          order.status = Enums.orderStatus.Servido;
          order.cancelSource = Enums.cancelSource.pending;
        }
      }
      order.closed = true;
    }
  }

  randomString(length, chars) {
    var result = "";
    for (var i = length; i > 0; --i)
      result += chars[Math.floor(Math.random() * chars.length)];
    return result;
  }

  //remueve tildes, elimina caracteres no alfanuméricos y pasa a mayúsculas
  normalizeString(string: string) {
    return string
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-zA-Z0-9 ]/g, "")
      .toUpperCase();
  }

  cleanFileName(name) {
    return name.replace(" ", "_").replace(/[^A-Za-z_.-]/g, "");
  }

  alphaNumericRegEx() {
    return "^[0-9a-zA-ZñÑáéíóúÁÉÍÓÚ ]*$";
  }

  checkIfCodeExists(code, codes) {
    for (let co of codes) {
      if (co.trim(" ") == code.trim(" ")) return false;
    }
    return true;
  }

  sleep(duration) {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve(null);
      }, duration * 1000);
    });
  }

  async getResizedImg(imgUrl, size) {
    try {
      if (imgUrl.startsWith("data:")) {
        return imgUrl;
      }

      let imageRef = imgUrl.split("?")[0]; //remove parameters
      imageRef = decodeURIComponent(imageRef).replace(this.STORAGE_URL, "");

      const fileSize = size + "x" + size;
      const directory = imageRef.substring(0, imageRef.lastIndexOf("/"));
      const ext = "." + imageRef.split(".").pop();
      let filename = imageRef.split("/").pop().replace(ext, "");

      const resizedImageUrl =
        directory +
        "/" +
        RESIZED_IMG_FOLDER +
        "/" +
        filename +
        "_" +
        fileSize +
        ext;

      let storageRef = firebase.storage().ref(resizedImageUrl);
      return await storageRef.getDownloadURL();
    } catch (e) {
      return Promise.resolve(imgUrl);
    }
  }

  getTableNumberToShow(table) {
    if (table.tableNumberToShow) return table.tableNumberToShow;
    else if (table.numberToShow) return table.numberToShow;
    else if (table.tableNumber) return table.tableNumber;
    else return table.tableNumberId;
  }

  showErrorMsg(error: string) {
    Swal({
      type: "error",
      title: "Error",
      html:
        error +
        '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsAccept" type="button" role="button"" class="customSwalBtnRed">' +
        "Aceptar" +
        "</button>",
      showCancelButton: false,
      showConfirmButton: false,
    });
    let btn = document.getElementById("btnGiveOptionsAccept");
    btn.addEventListener("click", () => {
      Swal.close();
    });
  }

  showSuccessMsg(success: string) {
    Swal({
      type: "success",
      title: "Éxito",
      html: success,
      showCancelButton: false,
      showConfirmButton: false,
      timer: 3000,
    });
  }

  showInfoMsg(warning: string) {
    Swal({
      type: "warning",
      title: "Atención!",
      html:
        warning +
        '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsAccept" type="button" role="button"" class="customSwalBtnRed">' +
        "Aceptar" +
        "</button>",
      showCancelButton: false,
      showConfirmButton: false,
    });
    let btn = document.getElementById("btnGiveOptionsAccept");
    btn.addEventListener("click", () => {
      Swal.close();
    });
  }

  showConfirmationSwal(title, callback, cancelCallback?) {
    Swal({
      title: title,
      type: "question",
      html:
        '<br><br><div class="swalButtonContainer"><button id="btnCashConfirmationCancel" type="button" role="button"" class="customSwalBtnRed">' +
        "Cancelar" +
        "</button>" +
        '<button id="btnCashConfirmationOk" type="button" role="button" class="customSwalBtnGreen" >' +
        "Proseguir" +
        "</button><br></div>",
      showCancelButton: false,
      allowOutsideClick: false,
      showConfirmButton: false,
    });
    let btn = document.getElementById("btnCashConfirmationOk");
    btn.addEventListener("click", (e: Event) => {
      Swal.close();
      callback();
    });
    let btn2 = document.getElementById("btnCashConfirmationCancel");
    btn2.addEventListener("click", (e: Event) => {
      Swal.close();
      if (cancelCallback) cancelCallback();
      this.loadingProvider.dismiss();
    });
  }

  validateExists(field, fieldTitle?) {
    if (!field) {
      let errorText = "ingrese un valor";
      if (fieldTitle) errorText += " para " + fieldTitle;
      throw errorText;
    }
  }

  validatePositiveNumber(number, fieldTitle?) {
    this.validateExists(number, fieldTitle);
    if (number) {
      number = Number(number);
    }
    if (isNaN(number)) throw "ingrese un número";
    if (number && number <= 0) {
      throw "El valor debe ser un número mayor a cero";
    }
  }
  validateNaturalNumber(number, fieldTitle?) {
    this.validateExists(number, fieldTitle);
    if (number) {
      number = Number(number);
    }
    if (isNaN(number)) throw "ingrese un número";
    if (number && number < 0) {
      throw "El valor debe ser un número mayor o igual a cero";
    }
  }

  validateCutlery(condition, input, fieldTitle?) {
    if (condition) {
      this.validateNaturalNumber(input, fieldTitle);
    }
  }

  calculatePartialPaymentTotal(
    items,
    store?: Store,
    cutlery?,
    artisticCtulery?,
    discounts?
  ) {
    let subTotal = 0;
    let total = 0;
    let discount = 0;
    let cutleryTotal = 0;
    let artisticTotal = 0;
    if (items && items.length > 0) {
      for (let item of items) {
        subTotal += item.total;
      }
    }
    if (store.culteryPrice && cutlery)
      cutleryTotal = store.culteryPrice * cutlery;
    if (store.artisticCutlery && artisticCtulery)
      artisticTotal = store.artisticCutlery * artisticCtulery;

    subTotal += cutleryTotal + artisticTotal;

    if (discounts) {
      discount += this.getDiscountTotal(discounts, subTotal);
    }
    total = subTotal - discount;
    if (total < 0) total = 0;
    return {
      total: this.roundNumberTwoDecimals(total),
      subTotal: this.roundNumberTwoDecimals(subTotal),
      discount: this.roundNumberTwoDecimals(discount),
      cutleryTotal: this.roundNumberTwoDecimals(cutleryTotal),
      artisticTotal: this.roundNumberTwoDecimals(artisticTotal),
    };
  }

  calculateAdminOrderTotal(adminOrder) {
    let subTotal = 0;
    let discount = 0;
    let cutleryTotal = 0;
    let artisticTotal = 0;
    if (adminOrder.items && adminOrder.items.length > 0) {
      for (let item of adminOrder.items) {
        subTotal += item.total;
      }
    }
    if (subTotal < 0) subTotal = 0;
    if (adminOrder.discounts) {
      discount += this.getDiscountTotal(adminOrder.discounts, subTotal);
    }
    if (adminOrder.type == Enums.AdminOrderType.TABLE) {
      let adminTableOrder: AdminTableOrder = adminOrder;
      if (adminTableOrder.payments && adminTableOrder.payments.length) {
        for (let payment of adminTableOrder.payments) {
          if (payment.status != Enums.AdminPaymentStatus.INVOICE_NULLED) {
            cutleryTotal += payment.totalCutlery;
            artisticTotal += payment.totalArtisticCutlery;
            subTotal += payment.subTotal;
            if (payment.totalDiscounts) {
              if (payment.totalDiscounts > payment.subTotal)
                discount += payment.subTotal;
              else discount += payment.totalDiscounts;
            }
          }
        }
      }
    }

    discount = this.roundNumberTwoDecimals(discount);
    adminOrder.totalCutlery = this.roundNumberTwoDecimals(cutleryTotal);
    adminOrder.totalArtisticCutlery =
      this.roundNumberTwoDecimals(artisticTotal);
    adminOrder.totalDiscounts = this.roundNumberTwoDecimals(discount);
    adminOrder.subTotal = this.roundNumberTwoDecimals(subTotal);
    adminOrder.total = this.roundNumberTwoDecimals(subTotal - discount);
    if (adminOrder.total < 0) adminOrder.total = 0;
  }

  getDiscountTotal(discounts, total) {
    let totalToDiscount = 0;
    let totalWithDiscounts = total;
    for (let discount of discounts) {
      if (discount.type == Enums.DiscountType.AMOUNT)
        discount.total = discount.number;
      if (discount.type == Enums.DiscountType.PERCENT)
        discount.total = Number(
          (totalWithDiscounts * discount.number > 0
            ? (totalWithDiscounts * discount.number) / 100
            : 0
          ).toFixed(2)
        );
      totalWithDiscounts -= discount.total;
      totalToDiscount += discount.total;
    }
    return this.roundNumberTwoDecimals(totalToDiscount);
  }

  isSameItemAndVariations(it1: CartItem, it2: CartItem) {
    if (it1.id != it2.id) return false;
    if (it1.options && it2.options) {
      if (it1.options.length != it2.options.length) return false;
      for (let i = 0; i < it1.options.length; i++) {
        if (
          it1.options[i].name != it2.options[i].name ||
          it1.options[i].qty != it2.options[i].qty
        )
          return false;
      }
      return true;
    }
    return !it1.options && !it2.options;
  }

  groupSameItems(items1: Array<CartItem>, itemsToClone: Array<CartItem>) {
    let optionsSame;
    let op1;
    let op2;
    let it1;
    let it2;
    let items2 = this.cloneArray(itemsToClone);
    for (let i = 0; i < items1.length; i++) {
      it1 = items1[i];
      for (let j = 0; j < items2.length; j++) {
        it2 = items2[j];
        if (it1.id == it2.id) {
          if (it1.options && it1.options.length) {
            if (
              it2.otions &&
              it2.options.length &&
              it2.options.length == it1.options.length
            ) {
              optionsSame = true;
              for (let h = 0; h < it1.options.length; h++) {
                op1 = it1.options[h];
                for (let k = 0; k < it2.options.length; k++) {
                  op2 = it2.options[k];
                  if (op1.name != op2.name || op1.quantity != op2.quantity)
                    optionsSame = false;
                }
              }
              if (optionsSame) {
                it1.quantity += it2.quantity;
                it1.total = it1.subTotal * it1.quantity;
                items2.splice(j, 1);
              }
            }
          } else if (!it2.otions || !it2.options.length) {
            it1.quantity += it2.quantity;
            it1.total = it1.subTotal * it1.quantity;
            items2.splice(j, 1);
          }
        }
      }
    }
    if (items2.length) this.concatArray(items1, items2);
    return items1;
  }

  cancelOrderSwal(acceptCallback, rejectCallback) {
    Swal({
      type: "warning",
      title: "cancelar orden",
      html:
        "¿Seguro de que desea cancelar la orden?" +
        '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsAccept" type="button" role="button"" class="customSwalBtnRed">' +
        "Cancelar Orden" +
        "</button>" +
        '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsCancel" type="button" role="button"" class="customSwalBtnGreen">' +
        "Volver" +
        "</button>",
      showCancelButton: false,
      showConfirmButton: false,
    });
    let btn = document.getElementById("btnGiveOptionsAccept");
    btn.addEventListener("click", (e: Event) => {
      acceptCallback();
    });
    let btn2 = document.getElementById("btnGiveOptionsCancel");
    btn2.addEventListener("click", (e: Event) => {
      rejectCallback();
      Swal.close();
    });
  }

  cancelSwalConfirmation() {
    return new Promise<SweetAlertResult>((resolve) => {
      Swal({
        title: "Ingrese motivo de cancelación",
        input: "textarea",
        allowEnterKey: false,
        allowEscapeKey: false,
        showCancelButton: true,
        inputAttributes: {
          maxLength: "100",
        },
        inputValidator: (value) => {
          if (!value) {
            return "Debe ingresar un motivo";
          }
        },
      }).then((res) => {
        resolve(res);
      });
    });
  }

  equalObjects(object1: Object, object2: Object): boolean {
    return (
      Object.keys(object1).every((key) => object1[key] === object2[key]) &&
      Object.keys(object2).every((key) => object1[key] === object2[key])
    );
  }

  equalArrayObjects(array1: Object[], array2: Object[]): boolean {
    if (array1.length !== array2.length) return false;
    for (let index = 0; index < array1.length; index++) {
      if (!this.equalObjects(array1[index], array2[index])) return false;
    }
    return true;
  }

  generateTimeArray(start, end, book) {
    let arrayToReturn = [];
    if (book) {
      arrayToReturn.push("(Dejar Vacío)");
    }
    let now = this.generalProvider.getCalculatedTime().format("YYYY-MM-DD");
    let momentEnd = moment(now + " " + end, "YYYY-MM-DD HH:mm");
    let momentStart = moment(now + " " + start, "YYYY-MM-DD HH:mm");
    while (momentEnd >= momentStart) {
      arrayToReturn.push(momentStart.format("HH:mm"));
      momentStart.add(15, "minutes");
    }
    return arrayToReturn;
  }

  attemptPreviousOrderArray(categoryStore) {
    if (categoryStore[0] && categoryStore[0].orderInList != undefined) {
      categoryStore = categoryStore.sort(function (a, b) {
        if (a.orderInList < b.orderInList) {
          return -1;
        }
        if (a.orderInList > b.orderInList) {
          return 1;
        }
        return 0;
      });
    }
  }

  reOrderCategoryArray(categoryStore) {
    for (let i = 0; i < categoryStore.length; i++) {
      categoryStore[i].orderInList = i;
    }
  }

  sortWaiterDays(waiter) {
    if (waiter.waiterShiftsDays) {
      waiter.waiterShiftsDays = waiter.waiterShiftsDays.sort((a, b) => {
        if (a.day < b.day) {
          return -1;
        }
        if (a.day > b.day) {
          return 1;
        }
        return 0;
      });
    }
  }

  throwSystemError(msg) {
    throw { systemError: true, msg: msg };
  }

  isInShiftConflict(shift1, shift2) {
    return (
      shift1.timeStart == shift2.timeStart ||
      shift1.timeEnd == shift2.timeEnd ||
      (shift1.timeStart < shift2.timeEnd && shift1.timeEnd > shift2.timeEnd) ||
      (shift2.timeStart < shift1.timeEnd && shift2.timeEnd > shift1.timeEnd)
    );
  }

  setToPaid(adminOrder: AdminTableOrder) {
    if (adminOrder.payments) {
      for (let payment of adminOrder.payments) {
        if (payment.status != Enums.AdminPaymentStatus.INVOICE_NULLED)
          payment.status = Enums.AdminPaymentStatus.PAY_COMPLETED;
      }
    }
  }

  tableStatus(adminOrder) {
    let allPaid;
    let allNulled;
    if (!adminOrder.items || !adminOrder.items.length) {
      if (adminOrder.payments && adminOrder.payments.length) {
        allPaid = true;
        allNulled = true;
        for (let payment of adminOrder.payments) {
          if (
            payment.status != Enums.AdminPaymentStatus.PAY_COMPLETED &&
            payment.status != Enums.AdminPaymentStatus.INVOICE_NULLED
          )
            allPaid = false;
          if (payment.status != Enums.AdminPaymentStatus.INVOICE_NULLED)
            allNulled = false;
        }
        if (allPaid) return Enums.AdminOrderStatus.PAYED;
        else if (allNulled) return Enums.AdminOrderStatus.OPEN;
        else return Enums.AdminOrderStatus.BILLED;
      } else {
        return Enums.AdminOrderStatus.EMPTY;
      }
    } else {
      return Enums.AdminOrderStatus.OPEN;
    }
  }

  roundNumberTwoDecimals(num: any): number {
    return Number(num.toFixed(2)) || 0;
  }

  compareSearchStrings(compareTo: String, searchTerm: String) {
    if (
      searchTerm &&
      compareTo &&
      compareTo
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "") //Para buscar tildes
        .toLowerCase()
        .indexOf(searchTerm.toLowerCase()) > -1
    ) {
      return true;
    }
    return false;
  }

  createMovement(
    cashRegisterId,
    userId,
    total,
    type,
    date,
    year,
    month,
    day,
    dayOfWeek,
    timeOfDay,
    globalRegisterRef,
    method?,
    movement?,
    devolution?,
    paymentRef?
  ) {
    let cashMovement = {
      movement: movement ? movement : null,
      amount: total,
      movementType: type,
      paymentMethod: method ? method : null,
      cashRegisterId: cashRegisterId,
      userId: userId,
      date: date,
      year: year,
      month: month,
      day: day,
      dayOfWeek: dayOfWeek,
      timeOfDay: timeOfDay,
      isDevolution: devolution ? devolution : false,
      globalRegisterRef: globalRegisterRef,
      paymentRef: paymentRef ? paymentRef : null,
      casheerName:this.userName,
    };
    return cashMovement;
  }
  
  getCashMovementType(orderType: Enums.AdminOrderType) {
    if (orderType == Enums.AdminOrderType.DELIVERY)
      return Enums.MovementType.DELIVERY;
    if (orderType == Enums.AdminOrderType.TABLE)
      return Enums.MovementType.TABLE;
    if (orderType == Enums.AdminOrderType.TAKE_AWAY)
      return Enums.MovementType.TAKE_AWAY;
  }
}
