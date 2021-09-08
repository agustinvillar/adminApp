import { Injectable } from '@angular/core';
import { AngularFirestore } from 'angularfire2/firestore';
import { adminstatus } from '../../models/adminstatus';
import { Events } from 'ionic-angular';
import { TypeOfUser } from '../../models/typeOfUser';
<<<<<<< HEAD
import { MOROSE_PENALTY } from "../constants";
import { BOOKING_ORDER_CANCEL_LIMIT, TAKEAWAY_CANCEL_LIMIT } from "../constants";
=======
import { ADMIN_ORDER_NUMBER_START, MOROSE_PENALTY } from "../constants";
import { BOOKING_ORDER_CANCEL_LIMIT, CANCEL_ERROR_TYPE, TAKEAWAY_CANCEL_LIMIT } from "../constants";
>>>>>>> a6a20211c35a7b11adcc3db8c65be6ee395cfa25
import { Constants } from '../../models/constants';
import { ServicesProvided } from '../../models/servicesProvided';
import { MoodInPlace } from '../../models/moodInPlace';
import { PublicInPlace } from '../../models/publicInPlace';
import firebase from 'firebase';
import { CommonCodeProvider } from '../common-code/common-code';
import { PrintEvent } from '../../models/printEvent';
import CryptoJS from 'crypto-js';


@Injectable()
export class SettingProvider {
  private morosePenalty: number = MOROSE_PENALTY;
  private defaultStay: number;
  private takeAwayCancelTime: number = TAKEAWAY_CANCEL_LIMIT;
  private bookingCancelTime: number = BOOKING_ORDER_CANCEL_LIMIT;
  private bookingTimeLimitFromNow: number;
  private surcharge: number;
  private surchargeEnabled: boolean;
  private cardAcquirers: Array<string>;
  constructor(public afs: AngularFirestore, public events: Events,
    public commonCodeProvider: CommonCodeProvider) {
    this.listenConstants();
  }

  listenConstants() {
    this.afs.collection('settings').doc<Constants>('constants').valueChanges().subscribe(res => {
      this.surcharge = res.surcharge;
      this.surchargeEnabled = res.surchargeEnabled;
    });
  }


  getOrderNumber() {
    let documentReference = this.afs.collection('settings').doc<Constants>('order');
    return firebase.firestore().runTransaction(t => {
      return t.get(documentReference.ref)
        .then(doc => {
          let order = doc.data();
          if (!order.adminOrderNumber) {
            order.adminOrderNumber = ADMIN_ORDER_NUMBER_START;
          }
          let valueToReturn = order.adminOrderNumber;
          t.update(documentReference.ref, {
            adminOrderNumber: order.adminOrderNumber + 1,
          });
          return valueToReturn;
        });
    });
  }

  getCardAcquirers() {
    let data;
    const db = firebase.firestore();
    const doc = db.collection('settings').doc('cardAcquirers');
    return new Promise((resolve, reject) => {
      doc.get().then(docu => {
        data = docu.data();
        resolve(data.cards);
      });
    });
  }

  getConstantsOnce() {
    return this.afs.collection('settings').doc<Constants>('constants').valueChanges().take(1).subscribe(res => {
      if (res) {
        this.defaultStay = res.defaultStay;
        if (res.morosePenalty) {
          this.morosePenalty = res.morosePenalty;
        }
        if (res.takeAwayCancelLimit) {
          this.takeAwayCancelTime = res.takeAwayCancelLimit;
        }
        if (res.bookingCancelLimit) {
          this.bookingCancelTime = res.bookingCancelLimit;
        }
        if (res.bookingTimeLimitFromNow) {
          this.bookingTimeLimitFromNow = res.bookingTimeLimitFromNow;
        }
      }
    });
  }

  getConstantBookingTimeLimit() {
    return this.bookingTimeLimitFromNow;
  }

  getConstantMorosePenalty() {
    return this.morosePenalty;
  }

  getConstantDefaultStay() {
    return this.defaultStay;
  }

  getConstantTakeAwayLimit() {
    return this.takeAwayCancelTime;
  }

  getConstantBookingCancelLimit() {
    return this.bookingCancelTime;
  }

  getSurcharge() {
    if (this.surchargeEnabled == undefined) return 0;
    if (this.surchargeEnabled == false) return 0;
    return this.surcharge;
  }

  getSurchargeEnabled() {
    return this.surchargeEnabled;
  }

  adminStatus() {
    this.adminStatus2().subscribe(doc => {
      let adminstatus = doc.statusAdminResto;
      this.events.publish('restostatus', adminstatus);
    })
  }

  adminStatus2() {
    return this.afs.collection('settings').doc<adminstatus>('PlatformStatus').valueChanges();
  }

  getUserTypes() {
    return this.afs.collection('settings').doc<TypeOfUser>('typesOfRestoUsers').valueChanges();
  }

  getServicesProvided() {
    return this.afs.collection('settings').doc<ServicesProvided>('ServicesProvided').valueChanges();
  }
  getMoodInPlace() {
    return this.afs.collection('settings').doc<MoodInPlace>('Ambience').valueChanges();
  }
  getPublicInPlace() {
    return this.afs.collection('settings').doc<PublicInPlace>('TargetAudience').valueChanges();
  }  
  getPrintEvents() {
    return this.afs.collection('settings').doc<PrintEvent>('printEvents').valueChanges();
  }

  getAlphaNumericCodes() {
    let data;
    const db = firebase.firestore();
    const doc = db.collection('settings').doc('alphaNumericCodes');
    return new Promise((resolve, reject) => {
      doc.get().then(docu => {
        data = docu.data();
        resolve(data.codes);
      });
    });
  }

  saveNewAlphaNumericCode(code) {
    const documentReference = this.afs.doc('settings/' + 'alphaNumericCodes');
    // running the transaction
    return firebase.firestore().runTransaction(t => {
      // returning the transaction function
      return t.get(documentReference.ref)
        .then(doc => {
          const data = doc.data();
          if (this.commonCodeProvider.checkIfCodeExists(code, data.codes)) {
            data.codes.push(code);
            return t.update(documentReference.ref, {
              codes: data.codes
            });
          } else {
            throw 'exists';
          }
        });
    });
  }

  getOrderNumberAndIncrease() {
    const documentReference = this.afs.doc('settings/' + 'order');
    // running the transaction
    return new Promise((resolve, reject) => {
      return firebase.firestore().runTransaction(t => {
        return t.get(documentReference.ref)
          .then(doc => {
            let order = doc.data();
            let orderNumber = order.orderNumber;
            resolve(orderNumber);
            t.update(documentReference.ref, {
              orderNumber: order.orderNumber + 1,
            });
          });
      });
    });
  }
  
  getConstants(): Promise<{ surcharge: number, surchargeEnabled: boolean, IMMAuthoActive: boolean, daysRestoLog: boolean, restoLog: boolean }> {
    return new Promise((resolve, reject) => {
      this.afs.collection("settings").doc("constants").snapshotChanges().subscribe(doc => {
        var data = doc.payload.data();
        return resolve({ surcharge: data.surcharge, surchargeEnabled: data.surchargeEnabled, IMMAuthoActive: data.IMMAuthorizationActive, daysRestoLog: data.daysRestoLog, restoLog: data.restoLog });
      }, error => {
        return reject(error);
      })
    });
  }

  checkPassword(input: string, password: string) {
    return new Promise<void>((resolve, reject) => {
      this.afs.collection("settings").doc("passwords").snapshotChanges().subscribe(doc => {
        var data = doc.payload.data();
        const hash = CryptoJS.SHA256(input).toString(CryptoJS.enc.Hex);
        // const datahash = CryptoJS.SHA256(data[password]).toString(CryptoJS.enc.Hex);
        hash === data[password] ? resolve() : reject('Constraseña incorrecta');
      }, error => {
        return reject(error);
      })
    });
  }


}
