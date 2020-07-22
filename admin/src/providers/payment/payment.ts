import { GeneralProvider } from './../API/general/general';
import { BillingInfo } from './../../models/billingInfo';
import { Payment } from './../../models/payment';
import { StoreProvider } from './../store/store';
import { Injectable } from "@angular/core";
import { HttpClient, HttpHeaders, HttpParams } from "@angular/common/http";
import { API_URL } from '../constants';
import { Store } from '../../models/store';
import { BehaviorSubject } from 'rxjs';
import { CashConfirmation } from '../../models/cashConfirmation';
import { AngularFirestore, AngularFirestoreCollection } from 'angularfire2/firestore';
import { TableOpeningFamily } from '../../models/tableOpeningFamily';
import firebase from 'firebase';
import { TakeAwayOpening } from '../../models/takeAwayOpening';
import { PaymentOrderType } from '../../app/enums';
import { User } from '../../models/user';
import { TableOpening } from '../../models/tableOpening';
import { PaymentForEmail } from '../API/model/PaymentForEmail';
import moment from 'moment';
import * as Enums from '../../app/enums';
import { PaymentFirebase } from '../../models/paymentFirebase';

@Injectable()
export class PaymentProvider {

  paymentCollection: AngularFirestoreCollection<PaymentFirebase>;
  payments: PaymentFirebase[];

  constructor(public afs: AngularFirestore, private http: HttpClient, private storeProvider: StoreProvider, private generalProvider: GeneralProvider) {
  }

  all() {
    return this.paymentCollection.snapshotChanges().map(actions => {
      return actions.map(a => {
        const data = a.payload.doc.data() as PaymentFirebase;
        const id = a.payload.doc.id;
        return { id, ...data };
      });
    });
  }

  getAll() {
    return new Promise<PaymentFirebase[]>((resolve) => {
      if (!this.payments) {
        this.paymentCollection = this.afs.collection<PaymentFirebase>('payments',
          ref => ref.where('tableOpening.storeId', '==', this.storeProvider.getCurrent().id).orderBy('paymentDate', 'desc'));
        this.all().subscribe((payments: Array<PaymentFirebase>) => {
          this.payments = payments;
          return resolve(this.payments)
        });
      } else {
        return resolve(this.payments);
      }
    })
  }

  getPaymentsByStore(from: Date, to: Date) {
    return this.generalProvider.getJsonWebToken().then(token => {
      const storeId = this.storeProvider.getCurrent().id;
      if (storeId) {
        const url = API_URL + '/api/Payments/GetPaymentByStore';
        const options = {
          headers: new HttpHeaders().append('Content-Type', 'application/json').append('Authorization', token),
          params: { storeId: storeId, from: from.toISOString(), to: to.toISOString() }
        };
        return this.http.get<Payment[]>(url, options).toPromise();
      }
    });
  }

  refundByOrder(orderId) {
    return this.generalProvider.getJsonWebToken().then(token => {
      const url = API_URL + '/api/Payments/RefundByOrder';
      const options = { headers: new HttpHeaders().append('Content-Type', 'application/json').append('Authorization', token) };
      const body = { Id: orderId };
      return this.http.post<any>(url, body, options).toPromise();
    });
  }

  getBillingInfo(store: Store): Promise<BillingInfo> {
    return this.generalProvider.getJsonWebToken().then(token => {
      const url = API_URL + 'api/Store/BillingDetails';
      const options = {
        params: new HttpParams().append('storeId', store.id),
        headers: new HttpHeaders().append('Authorization', token)
          .append('Content-Type', 'application/json')
      };
      return this.http.get<BillingInfo>(url, options).toPromise();
    });
  }

  payWithCash(email: string, amount: number, storeId: string, tipo: PaymentOrderType, entityId: string, propina?: number) {
    return this.generalProvider.getJsonWebToken().then(token => {
      const url = API_URL + 'api/Payments/Cash';
      const body = {
        Email: email,
        Amount: amount,
        StoreId: storeId,
        Tipo: tipo,
        Tip: propina ? propina : 0,
        EntityId: entityId
      };
      const options = { headers: new HttpHeaders().append('Content-Type', 'application/json').append('Authorization', token) };
      return this.http.post(url, body, options).toPromise();
    });
  }

  refund(paymentId) {
    return this.generalProvider.getJsonWebToken().then(token => {
      const url = API_URL + '/api/Payments/Refund';
      const options = { headers: new HttpHeaders().append('Content-Type', 'application/json').append('Authorization', token) };
      const body = { PaymentId: paymentId };
      return this.http.post<any>(url, body, options).toPromise();
    });
  }

  refundBooking(bookingRef: string) {
    return this.generalProvider.getJsonWebToken().then(token => {
      const url = API_URL + '/api/Payments/RefundBooking';
      const options = { headers: new HttpHeaders().append('Content-Type', 'application/json').append('Authorization', token) };
      const body = { Id: bookingRef };
      return this.http.post<any>(url, body, options).toPromise();
    });
  }

  getPaymentItems(paymentId, tipo: 'TAKE_AWAY' | 'TABLE_OPENING') {
    return this.generalProvider.getJsonWebToken().then(token => {
      const url = API_URL + 'api/Payments/Info';
      const type = (tipo == 'TAKE_AWAY' ? "1" : tipo == 'TABLE_OPENING' ? "2" : "3");
      const options = {
        headers: new HttpHeaders().append('Content-Type', 'application/json').append('Authorization', token),
        params: { paymentId: paymentId, tipo: type }
      };
      return this.http.get<any>(url, options).toPromise();
    });
  }


  getPaymentItemsFirebase(paymentId) {
    let payment;
    const db = firebase.firestore();
    const collection = db.collection('payments');
    const query = collection.where('paymentId', '==', paymentId);
    return new Promise<any>((resolve, reject) => {
      return query.get().then(snapshot => {
        snapshot.forEach(doc => {
          payment = doc.data();
          payment.id = doc.id;
        })
        !payment ? reject() :
          resolve({
            payment: payment,
            entity: payment.type == Enums.PaymentType.TABLE_OPENING ? payment.tableOpening : payment.taOpening
          });
      }).catch(err => {
        return reject(err);
      })
    })
  }

  confirmPayWithCash(tableopeningId) {
    return this.generalProvider.getJsonWebToken().then(token => {
      const url = API_URL + 'api/Payments/ConfirmCashPayment';
      const body = { TableOpeningId: tableopeningId };
      const options = { headers: new HttpHeaders().append('Content-Type', 'application/json').append('Authorization', token) };
      return this.http.put(url, body, options).toPromise();
    });
  }

  updateFirebaseIdPayment(firebaseId, paymentId) {
    return this.generalProvider.getJsonWebToken().then(token => {
      const url = API_URL + 'api/Payments/SetFirebaseId';
      const body = { FirebaseId: firebaseId, PaymentId: paymentId };
      const options = { headers: new HttpHeaders().append('Content-Type', 'application/json').append('Authorization', token) };
      return this.http.put<any>(url, body, options).toPromise();
    });
  }

  updateFirebaseIdTableOpeningPayment(paymentId, tfId, toId) {
    return firebase.firestore().runTransaction(t => {
      const tFReference = this.afs.doc<TableOpeningFamily>('tableOpeningFamily/' + tfId)
      return t.get(tFReference.ref)
        .then(doc => {
          let tableFamily = doc.data();
          for (let to of tableFamily.tableOpenings) {
            if (to.id == toId) {
              to.paymentId = paymentId;
            }
          }
          return t.update(tFReference.ref, {
            tableOpenings: tableFamily.tableOpenings
          });
        });
    });
  }

  add(user: User, tableOpening: TableOpening, rut: string, debt: number, paymentId: number) {
    this.generalProvider.getServerTime().then(time => {
      let now = moment(time, 'YYYY-MM-DD HH:mm');
      let createdAt = this.generalProvider.getCalculatedTime().format("YYYY-MM-DD HH:mm");
      let topening = JSON.parse(JSON.stringify(tableOpening));

      this.getPaymentInfo(paymentId).then(pay => {
        let payment: any = {
          userId: tableOpening.userId,
          user: user,
          tableOpening: topening,
          mailSended: false,
          status: "Confirmed",
          totalToPay: pay.Amount,
          paymentDate: createdAt,
          rut: rut,
          type: "tableOpening",
          payMethod: pay.CardBrand,
          paymentType: pay.PaymentMethod,
          paymentId: paymentId,
          surcharge: pay.Surcharge
        };
        if (pay.Card) {
          payment.expirationMonth = pay.Card.ExpirationMonth
          payment.expirationYear = pay.Card.ExpirationYear
          payment.firstSixDigits = pay.Card.FirstSixDigits
          payment.lastFourDigits = pay.Card.LastFourDigits
        }
        this.afs.collection<Payment>('payments').add(payment).catch(err => { throw err; });
      }).catch(e => {
      });
    });
  }

  getPaymentInfo(paymentId: number) {
    return this.generalProvider.getJsonWebToken().then(token => {
      const url = API_URL + 'api/Payments/GetPaymentInfoForEmail';
      const options = {
        params: new HttpParams().append('paymentId', paymentId + ''),
        headers: new HttpHeaders().append('Content-Type', 'application/json').append('Authorization', token)
      }
      return this.http.get<PaymentForEmail>(url, options).toPromise();
    });
  }

}
