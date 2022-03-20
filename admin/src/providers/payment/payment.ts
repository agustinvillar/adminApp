import { HttpClient, HttpHeaders, HttpParams } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { AngularFirestore, AngularFirestoreCollection } from 'angularfire2/firestore';
import firebase from 'firebase';
import * as Enums from '../../app/enums';
import { PaymentOrderType } from '../../app/enums';
import { Order } from '../../models/order';
import { Store } from '../../models/store';
import { TableOpening } from '../../models/tableOpening';
import { TableOpeningFamily } from '../../models/tableOpeningFamily';
import { User } from '../../models/user';
import { PaymentForEmail } from '../API/model/PaymentForEmail';
import { API_URL } from '../constants';
import { BillingInfo } from './../../models/billingInfo';
import { Payment } from './../../models/payment';
import { GeneralProvider } from './../API/general/general';
import { Discount, GroupByField, MethodEnum, ProviderEnum, StatusEnum } from './../API/model/PaymentDto';
import { StoreProvider } from './../store/store';

@Injectable()
export class PaymentProvider {

  paymentCollection: AngularFirestoreCollection<Payment>;
  payments: Payment[];

  constructor(public afs: AngularFirestore, private http: HttpClient, private storeProvider: StoreProvider,
    private generalProvider: GeneralProvider) {
  }

  all() {
    return this.paymentCollection.snapshotChanges().map(actions => {
      return actions.map(a => {
        const data = a.payload.doc.data() as Payment;
        const id = a.payload.doc.id;
        return { id, ...data };
      });
    });
  }

  getAll() {
    return new Promise<Payment[]>((resolve) => {
      if (!this.payments) {
        this.paymentCollection = this.afs.collection<Payment>('payments',
          ref => ref.where('tableOpening.storeId', '==', this.storeProvider.getCurrent().id).orderBy('paymentDate', 'desc'));
        this.all().subscribe((payments: Array<Payment>) => {
          this.payments = payments;
          return resolve(this.payments)
        });
      } else {
        return resolve(this.payments);
      }
    })
  }


  getPaymentByStore(id: string) {
    let payments = [];
    let query = firebase.firestore()
    .collection('payments')
    .where('taOpening.storeId', '==', id);
    return new Promise<Payment[]>((resolve) => {
      query.get().then(snapshot => {
        snapshot.forEach(doc => {
          payments.push(doc.data());
        });
        resolve(payments);
      });
    });
  }

  async getPaymentsForMarketStores(data: { storeIds?: Array<string>, from?: Date, to?: Date, status?: StatusEnum }) {
    if (!data) throw new Error("object 'params' is undefinded");

    const token = await this.generalProvider.getJsonWebToken();
    const url = API_URL + '/api/Payments/GetPaymentsByListStore';
    const body = {
      storeIds: data.storeIds,
      from: data.from.toISOString(),
      to: data.to.toISOString(),
      status: data.status.toString(),
    };
    const options = {
      headers: new HttpHeaders()
        .append('Content-Type', 'application/json')
        .append('Authorization', token)
    };
    return this.http.post<any>(url, body, options).toPromise();
  }

  getPaymentsByStore(args: { from?: Date, to?: Date, provider?: ProviderEnum, status?: StatusEnum, groupBy?: GroupByField }) {
    if (!args) throw new Error("object 'params' is undefinded");
    return this.generalProvider.getJsonWebToken().then(token => {
      const storeId = this.storeProvider.getCurrent().id;
      if (storeId) {

        let params = new HttpParams().append('storeId', storeId);
        if (args.from) params = params.append('from', args.from.toISOString())
        if (args.to) params = params.append('to', args.to.toISOString())
        if (args.provider) params = params.append('provider', args.provider.toString())
        if (args.status) params = params.append('status', args.status.toString())
        if (args.groupBy) params = params.append('groupBy', args.groupBy.toString())

        const url = API_URL + '/api/Payments/GetPaymentByStore';
        const options = {
          headers: new HttpHeaders().append('Content-Type', 'application/json')
            .append('Authorization', token),
          params: params
        };

        return this.http.get<any>(url, options).toPromise();
      }
    });
  }

  refundByOrder(orderId, storeId) {
    return this.generalProvider.getJsonWebToken().then(token => {
      const url = API_URL + '/api/Payments/RefundByOrder';
      const options = { headers: new HttpHeaders().append('Content-Type', 'application/json').append('Authorization', token) };
      const body = { Id: orderId, StoreId: storeId };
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

  payWithCash(to: TableOpening, amount: number, tipo: PaymentOrderType, tableFamily: TableOpeningFamily, cardBin?: string) {
    let offerCupons = [];
    let offerCouponDiscount = 0;
    if (to.offerCupon || (to.payingForAll && tableFamily.offerCupon)) {
      offerCupons.push(tableFamily.offerCupon.id);
      offerCouponDiscount = tableFamily.discountAmmount ? tableFamily.discountAmmount : to.discountAmmount;
    }

    return this.generalProvider.getJsonWebToken().then(token => {
      const url = API_URL + 'api/Payments/Cash';
      const body = {
        Email: to.userEmail,
        Amount: amount,
        StoreId: to.storeId,
        Tipo: tipo,
        Tip: to.propina ? to.propina : 0,
        EntityId: to.id,
        Method: to.payWithPOS ? MethodEnum.POS : MethodEnum.CASH,
        OfferCupons: JSON.stringify(offerCupons),
        DiscountAmount: offerCouponDiscount,
        CardBin: cardBin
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
      const body = { Id: bookingRef, storeId: this.storeProvider.getCurrent().id };
      return this.http.post<any>(url, body, options).toPromise();
    });
  }

  getPaymentItemsFirebase(paymentId) {
    const db = firebase.firestore();
    const collection = db.collection('payments');
    const query = collection.where('paymentId', '==', paymentId);
    return new Promise<{ payment: Payment, entity: any }>((resolve, reject) => {
      return query.get().then(snapshot => {
        if (snapshot.empty) reject(null)
        snapshot.forEach(doc => {
          let payment = doc.data() as Payment;
          payment.id = doc.id;
          resolve({
            payment: payment,
            entity: payment.type == Enums.PaymentType.TABLE_OPENING ? payment.tableOpening : payment.taOpening
          });
        })
      })
    })
  }


  async add(
    data: {
      user: User,
      tableOpening: TableOpening,
      tableOpeningFamily: TableOpeningFamily,
      paymentId: number,
      paidAll?: Array<Order>,
      rut?: string
    }
  ) {
    let createdAt = this.generalProvider.getCalculatedTime().toDate().valueOf();
    let tableOpeningFamily;
    if (data.paidAll) {
      data.tableOpening.orders = data.paidAll;
      tableOpeningFamily = data.tableOpeningFamily;
    }
    let topening = JSON.parse(JSON.stringify(data.tableOpening));

    let pay = await this.getPaymentInfo(data.paymentId);

    let payment: Payment = {
      userId: data.tableOpening.userId,
      user: data.user,
      tableOpening: topening,
      tableOpeningFamily: tableOpeningFamily || null,
      mailSended: false,
      status: Enums.PaymentStatus.CONFIRMED,
      totalToPay: pay.Amount,
      paymentDate: createdAt,
      rut: data.rut || null,
      type: Enums.PaymentType.TABLE_OPENING,
      payMethod: pay.CardBrand,
      paymentType: pay.PaymentMethod,
      paymentId: data.paymentId,
      surcharge: pay.Surcharge,
      discounts: pay.Discounts.map(d => {
        return { amount: d.Amount, name: d.Name, type: d.Type  }
      })
    };
    if (pay.Card) {
      payment.expirationMonth = pay.Card.ExpirationMonth
      payment.expirationYear = pay.Card.ExpirationYear
      payment.firstSixDigits = pay.Card.FirstSixDigits
      payment.lastFourDigits = pay.Card.LastFourDigits
    }
    return this.afs.collection<Payment>('payments').add(payment);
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

  confirmPayment(id: string, customerId: string) {
    return this.generalProvider.getJsonWebToken().then(token => {
      const url = API_URL + 'api/GeoPay/ConfirmPayment';
      const options = { headers: new HttpHeaders().append('Content-Type', 'application/json').append('Authorization', token) };
      const body = {
        EntityId: id,
        CustomerId: customerId
      };
      return this.http.post<any>(url, body, options).toPromise();
    });
  }

  getAccountStates(storeId: string, page?: number) {
    return this.generalProvider.getJsonWebToken().then(token => {
      const url = API_URL + 'api/Financial/InvoicesToStore';
      const options = {
        params: new HttpParams().append('storeId', storeId),
        headers: new HttpHeaders().append('Authorization', token)
      }

      if (page)
        options.params = options.params.append('page', page.toString());
      else
        options.params = options.params.append('page', undefined);

      return this.http.get<any>(url, options).toPromise();
    });
  }

  getDiscounts(storeId: string, from: Date, to: Date) {
    return this.generalProvider.getJsonWebToken().then(token => {
      const url = API_URL + 'api/Store/Discounts';
      const options = {
        params: new HttpParams().append('storeId', storeId),
        headers: new HttpHeaders().append('Authorization', token)
      }
      if (from)
        options.params = options.params.append('from', from.toISOString());
      else
        options.params = options.params.append('from', undefined);

      if (to)
        options.params = options.params.append('to', to.toISOString());
      else
        options.params = options.params.append('to', undefined);

      return this.http.get<any>(url, options).toPromise();
    });
  }

  getDiscountsCard(total: number, bin: string, storeId: string, type: number) {
    return this.generalProvider.getJsonWebToken().then(token => {
      const url = API_URL + '/api/Payments/Discounts';
      const options = {
        headers: new HttpHeaders().append('Authorization', token),
        params: new HttpParams().append('total', total.toString()).append('bin', bin).append('storeId', storeId)
      };
      options.params = options.params.append('type', type.toString());
      return this.http.get<Discount[]>(url, options).toPromise();
    });
  }

  getStoreCoupons(storeId: string) {
    return this.generalProvider.getJsonWebToken().then(token => {
      const url = API_URL + 'api/Store/Cupons';
      const options = {
        headers: new HttpHeaders().append('Authorization', token),
        params: new HttpParams().append('storeId', storeId)
      };
      return this.http.get<any>(url, options).toPromise();
    });
  }

  toCurrency(number: number): string {
    const currencyFormat = Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', });
    return currencyFormat.format(number);
  }

  /**
   * Get payments firebase
   * @param id 
   * @returns 
   */
  async getPayment(id: number) {
    let query = firebase.firestore().collection('payments').where('paymentId', '==', id)
    return new Promise<Payment>((resolve) => {
      query.get().then(snapshot => {
        snapshot.forEach(doc => {
          resolve(doc.data() as Payment);
        });
      });
    });
  }

}
