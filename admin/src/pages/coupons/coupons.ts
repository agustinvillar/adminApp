import { Component } from '@angular/core';
import { IonicPage } from 'ionic-angular';
import moment from 'moment';
import { Subscription } from 'rxjs';
import { OfferCupon } from '../../models/offerCupon';
import { Store } from '../../models/store';
import { GeneralProvider } from '../../providers/API/general/general';
import { LoadingProvider } from '../../providers/loading/loading';
import { PaymentProvider } from '../../providers/payment/payment';
import { StoreProvider } from '../../providers/store/store';

@IonicPage()
@Component({
  selector: 'page-coupons',
  templateUrl: 'coupons.html',
})
export class CouponsPage {
  coupons: Array<Array<OfferCupon>>;
  activeCoupons: Array<OfferCupon>;
  inactiveCoupons: Array<OfferCupon>;
  subscriptionsArray: Array<Subscription> = [];

  constructor(
    private storeProvider: StoreProvider,
    private paymentProvider: PaymentProvider,
    private loadingProvider: LoadingProvider,
    private generalProvider: GeneralProvider
  ) {
    this.loadingProvider.present('Cargando...');
    let sub = this.storeProvider.storeSubject.subscribe(
      async (store: Store) => {
        const time = await this.generalProvider.getServerTime();
        const now = moment(time).format('YYYY-MM-DD');
        this.coupons = [];
        this.activeCoupons = [];
        this.inactiveCoupons = [];

        const usedCoupons = await this.paymentProvider.getStoreCoupons(
          store.id
        );
        if (store.offerCupons) {
          store.offerCupons.forEach((coupon) => {
            coupon.payments = { amount: 0, quantity: 0 };
            usedCoupons[0].cupones.forEach((usedCoupon) => {
              if (usedCoupon.id === coupon.id) {
                coupon.payments.amount += +usedCoupon.discountAmount;
                coupon.payments.quantity++;
              }
            });

            this.isActive(coupon, now)
              ? this.activeCoupons.push(coupon)
              : this.inactiveCoupons.push(coupon);
          });
        }
        this.coupons.push(this.activeCoupons);
        this.coupons.push(this.inactiveCoupons);
        this.loadingProvider.dismiss();
      }
    );
    this.subscriptionsArray.push(sub);
  }

  isActive(coupon: OfferCupon, now: string) {
    return (
      coupon.active &&
      now >= coupon.startDate &&
      now <= coupon.validUntil &&
      coupon.quantity > coupon.used
    );
  }

  ionViewDidLeave() {
    this.subscriptionsArray.forEach((sub) => {
      if (sub) sub.unsubscribe();
    });
  }
}
