import { Component } from '@angular/core';
import { Subscription } from 'rxjs';
import { OfferCupon } from '../../models/offerCupon';
import { OfferCouponProvider } from '../../providers/offerCoupon/offerCoupon';
import { LoadingProvider } from '../../providers/loading/loading';
import { MenuController, ModalController } from 'ionic-angular';
import { UserProvider } from '../../providers/user/user';
import { GeneralProvider } from '../../providers/API/general/general';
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
  pinMenu: boolean;

  constructor(
    public offerCuponProvider: OfferCouponProvider, public loadingProvider: LoadingProvider,
    public modalCtrl: ModalController, public menu: MenuController, public userProvider: UserProvider, 
    public generalProvider: GeneralProvider
  ) {    
    this.loadingProvider.present('Cargando...');
    let sub = this.offerCuponProvider.all().subscribe(async (coupons: Array<OfferCupon>) => {
      const time = await this.generalProvider.getServerTime();
      const now = moment(time).format('YYYY-MM-DD');
      this.coupons = [];
      this.activeCoupons = [];
      this.inactiveCoupons = [];

      coupons.forEach(coupon => {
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