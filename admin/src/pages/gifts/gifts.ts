import { Component } from '@angular/core';
import {
  IonicPage,
  ModalController,
  NavController,
  NavParams,
} from 'ionic-angular';
import moment from 'moment';
import { Subscription } from 'rxjs';
import { GiftedProduct } from '../../models/giftedProduct';
import { GrantedGift } from '../../models/grantedGift';
import { Store } from '../../models/store';
import { GeneralProvider } from '../../providers/API/general/general';
import { CommonCodeProvider } from '../../providers/common-code/common-code';
import { GiftedProductsProvider } from '../../providers/giftedProducts/giftedProducts';
import { LoadingProvider } from '../../providers/loading/loading';
import { ADMIN_PAGES } from '../../providers/pages';
import { StoreProvider } from '../../providers/store/store';

@IonicPage()
@Component({
  selector: 'page-gifts',
  templateUrl: 'gifts.html',
})
export class GiftsPage {
  giftedProducts: Array<Array<GiftedProduct>>;
  activeGiftedProducts: Array<GiftedProduct>;
  inactiveGiftedProducts: Array<GiftedProduct>;
  grantedGifts: Array<GrantedGift>;
  subscriptionsArray: Array<Subscription> = [];
  store: Store;

  constructor(
    public navCtrl: NavController,
    public navParams: NavParams,
    private storeProvider: StoreProvider,
    private giftedProductProvider: GiftedProductsProvider,
    private generalProvider: GeneralProvider,
    private loadingProvider: LoadingProvider,
    private modalCtrl: ModalController,
    private commonProvider: CommonCodeProvider
  ) {}

  ionViewWillLoad() {
    this.store = this.storeProvider.getCurrent();
    let sub2 = this.giftedProductProvider
      .all(this.store.id)
      .subscribe((gifts: Array<GiftedProduct>) => {
        this.giftedProducts = [];
        this.activeGiftedProducts = [];
        this.inactiveGiftedProducts = [];
        this.loadAllGifts(gifts);
      });
    this.subscriptionsArray.push(sub2);
    let sub3 = this.giftedProductProvider
      .allGrantedGift(this.store.id)
      .subscribe((res: Array<GrantedGift>) => {
        this.grantedGifts = res;
      });
    this.subscriptionsArray.push(sub3);
  }

  ionViewWillLeave() {
    for (let sub of this.subscriptionsArray) {
      sub.unsubscribe();
    }
  }

  async loadAllGifts(gifts) {
    const time = await this.generalProvider.getServerTime();
    const now = moment(time).format('YYYY-MM-DD');
    let nowMoment = this.generalProvider.getCalculatedTime();
    let year = nowMoment.year();
    let month = nowMoment.month() + 1;
    let date = nowMoment.date();
    let gift;
    for (let i = 0; i < gifts.length; i++) {
      gift = gifts[i];
      let isFirstQuarter = date <= 15;
      let quarterResult = await this.getLastQuarterInfo(
        gift,
        month,
        year,
        isFirstQuarter
      );
      gift.quarterSum = quarterResult.giftSum;
      gift.quarterQuantity = quarterResult.giftQty;
      // gift.quantity = quarterResult.totalQty
      this.isGiftActive(gift, now)
        ? this.activeGiftedProducts.push(gift)
        : this.inactiveGiftedProducts.push(gift);
    }
    this.giftedProducts.push(this.activeGiftedProducts);
    this.giftedProducts.push(this.inactiveGiftedProducts);
    this.loadingProvider.dismiss();
  }

  getLastQuarterInfo(giftP: GiftedProduct, month, year, isFirstQuarter) {
    let quarterGiftsSum = 0;
    let quarterGiftQty = 0;
    let totalQty = 0;
    let giftDate;
    let halfOfMonth = moment(year + '-' + month + '-' + 15, 'YYYY-MM-DD');
    let startOfMonth = halfOfMonth
      .clone()
      .startOf('month')
      .format('YYYY-MM-DD');
    let endOfMonth = halfOfMonth.clone().endOf('month').format('YYYY-MM-DD');
    let gifts: any = this.grantedGifts.filter((gift) => {
      return gift.giftId == giftP.id;
    });
    if (gifts) {
      for (let gift of gifts) {
        if (giftP.id == gift.giftId) {
          totalQty += Number(gift.amount);
          giftDate = moment(gift.date, 'YYYY-MM-DD');
          if (isFirstQuarter) {
            if (
              giftDate.isSameOrAfter(startOfMonth) &&
              giftDate.isSameOrBefore(halfOfMonth)
            ) {
              quarterGiftsSum += Number(gift.amount) * Number(giftP.value);
              quarterGiftQty += Number(gift.amount);
            }
          } else {
            if (
              giftDate.isAfter(halfOfMonth) &&
              giftDate.isSameOrBefore(endOfMonth)
            ) {
              quarterGiftsSum += Number(gift.amount) * Number(giftP.value);
              quarterGiftQty += Number(gift.amount);
            }
          }
        }
      }
    }
    return {
      giftSum: quarterGiftsSum.toFixed(2),
      giftQty: quarterGiftQty.toFixed(0),
      totalQty: totalQty,
    };
  }

  getFullQuarterInfo(gift) {
    this.loadingProvider.present('calculando...');
    let grantedGifs: any = this.grantedGifts.filter((giftP) => {
      return gift.id == giftP.giftId;
    });
    grantedGifs.sort((a, b) => {
      if (a.date < b.date) {
        return -1;
      }
      if (b.date > a.date) {
        return 1;
      }
      return 0;
    });
    if (gift.quarterInfo && gift.quarterInfo.length) {
      let lastSaved = gift.quarterInfo[gift.quarterInfo.length - 1];
      let lastSavedDate = moment(lastSaved.to, 'YYYY-MM-DD').add(1, 'days');
      let newArray = this.commonProvider.cloneArray(gift.quarterInfo);
      this.calculateQuartersLogic(
        gift,
        lastSavedDate,
        newArray,
        gift.quarterInfo
      );
      this.modalCtrl
        .create(
          ADMIN_PAGES.MODAL_QUARTER_INFO_PAGE,
          { allQuartersInfo: newArray, store: this.store },
          { cssClass: 'modal-auto-height' }
        )
        .present();
      this.loadingProvider.dismiss();
    } else {
      let firstGift = grantedGifs ? grantedGifs[0] : null;
      if (firstGift) {
        let firstGiftDate = moment(firstGift.date, 'YYYY-MM-DD');
        let allQuartersInfo = [];
        this.calculateQuartersLogic(gift, firstGiftDate, allQuartersInfo, []);
        this.modalCtrl
          .create(
            ADMIN_PAGES.MODAL_QUARTER_INFO_PAGE,
            { allQuartersInfo: allQuartersInfo, store: this.store },
            { cssClass: 'modal-auto-height' }
          )
          .present();
        this.loadingProvider.dismiss();
      } else {
        this.commonProvider.showErrorMsg('No se han usado regalos aún');
        this.loadingProvider.dismiss();
      }
    }
  }

  calculateQuartersLogic(
    gift,
    firstGiftDate,
    allQuartersInfo,
    allQuartersToSave
  ) {
    let giftLastDate = moment(gift.validUntil);
    let year = giftLastDate.year();
    let month = giftLastDate.month() + 1;
    let nowMoment = this.generalProvider.getCalculatedTime();
    let isFirstQuarter = firstGiftDate.date() <= 15;
    let currentYear = firstGiftDate.year();
    let currentMonth = firstGiftDate.month() + 1;
    let currentHalfOfMonth = moment(
      currentYear + '-' + currentMonth + '-' + 15,
      'YYYY-MM-DD'
    );
    let currentStartOfMonth = currentHalfOfMonth.clone().startOf('month');
    let currentEndOfMonth = currentHalfOfMonth.clone().endOf('month');
    let currentInterval;
    let lastQuarterInfo;
    while (month <= currentMonth || year >= currentYear) {
      currentHalfOfMonth = moment(
        currentYear + '-' + currentMonth + '-' + 15,
        'YYYY-MM-DD'
      );
      currentStartOfMonth = currentHalfOfMonth.clone().startOf('month');
      currentEndOfMonth = currentHalfOfMonth.clone().endOf('month');
      if (
        isFirstQuarter &&
        nowMoment >= currentStartOfMonth &&
        giftLastDate > currentStartOfMonth
      ) {
        lastQuarterInfo = this.getLastQuarterInfo(
          gift,
          currentMonth,
          currentYear,
          true
        );
        currentInterval = {
          from: currentStartOfMonth.format('YYYY-MM-DD'),
          to: currentHalfOfMonth.format('YYYY-MM-DD'),
          amount: Number(lastQuarterInfo.giftSum),
          quantity: Number(lastQuarterInfo.giftQty),
          pending: nowMoment < currentHalfOfMonth,
        };
        if (!currentInterval.pending) allQuartersToSave.push(currentInterval);
        allQuartersInfo.push(currentInterval);
      }
      if (giftLastDate > currentHalfOfMonth && nowMoment > currentHalfOfMonth) {
        lastQuarterInfo = this.getLastQuarterInfo(
          gift,
          currentMonth,
          currentYear,
          false
        );
        currentInterval = {
          from: currentHalfOfMonth.format('YYYY-MM-DD'),
          to: currentEndOfMonth.format('YYYY-MM-DD'),
          amount: Number(lastQuarterInfo.giftSum),
          quantity: Number(lastQuarterInfo.giftQty),
          pending: nowMoment < currentEndOfMonth,
        };
        if (!currentInterval.pending) allQuartersToSave.push(currentInterval);
        allQuartersInfo.push(currentInterval);
      } else {
        break;
      }
      isFirstQuarter = true;
      if (currentMonth == 12 && year > currentYear) {
        currentYear++;
        currentMonth = 1;
      } else {
        currentMonth++;
      }
    }
    gift.quarterInfo = allQuartersToSave;
  }

  isGiftActive(gift: GiftedProduct, now: string) {
    return gift.active && now >= gift.startDate && now <= gift.validUntil;
  }
}
