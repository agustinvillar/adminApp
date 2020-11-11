import { Component } from '@angular/core';
import { Subscription } from 'rxjs';
import { StoreProvider } from '../../providers/store/store';
import { LoadingProvider } from '../../providers/loading/loading';
import { GeneralProvider } from '../../providers/API/general/general';
import { OfferCupon } from '../../models/offerCupon';
import { Store } from '../../models/store';
import moment from 'moment';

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
    public storeProvider: StoreProvider, public loadingProvider: LoadingProvider, 
    public generalProvider: GeneralProvider
  ) {    
    this.loadingProvider.present('Cargando...');
    let sub = this.storeProvider.storeSubject.subscribe(async (store: Store) => {
      const time = await this.generalProvider.getServerTime();
      const now = moment(time).format('YYYY-MM-DD');
      this.coupons = [];
      this.activeCoupons = [];
      this.inactiveCoupons = [];

      store.offerCupons.forEach(coupon => {
        this.isActive(coupon, now) ?
          this.activeCoupons.push(coupon) :
          this.inactiveCoupons.push(coupon);
      });
      this.coupons.push(this.activeCoupons);
      this.coupons.push(this.inactiveCoupons);
      this.loadingProvider.dismiss();
    });
    this.subscriptionsArray.push(sub);
  }

  isActive(coupon: OfferCupon, now: string) {    
    return coupon.active && 
      now >= coupon.startDate &&
      now <= coupon.validUntil &&
      coupon.quantity > coupon.used;
  }

  ionViewDidLeave() {
    this.subscriptionsArray.forEach(sub => { if(sub) sub.unsubscribe(); });  
  }
}