import { Component } from '@angular/core';
import { MatTableDataSource } from '@angular/material';
import { IonicPage, NavController, NavParams } from 'ionic-angular';
import { Subscription } from 'rxjs';
import { Store } from '../../models/store';
import { PaymentDto, StatusEnum } from '../../providers/API/model/PaymentDto';
import { DISCOUNT_MENOO } from '../../providers/constants';
import { MarketProvider } from '../../providers/market/market';
import { PaymentProvider } from '../../providers/payment/payment';

@IonicPage()
@Component({
  selector: 'page-market-finances',
  templateUrl: 'market-finances.html',
})
export class MarketFinancesPage {
  paymentsGroup: { Payments: PaymentDto; Key: string; Total: any }[];
  from = new Date();
  to = new Date();
  waiting: boolean;
  dataSource: MatTableDataSource<{
    Payments: PaymentDto;
    Key: string;
    Total: any;
  }>;
  displayedColumns = ['Key', 'Count', 'TotalMenoo', 'TotalBank', 'Total', 'TotalITAU'];
  error: any;
  cardName: string;

  dataSourcePayments: MatTableDataSource<any>;
  displayedColumnsPayments = ['Created', 'CardNumber', 'TypeName', 'TotalMenoo', 'TotalBank', 'Total', 'TotalITAU'];
  subscription: Subscription;
  storeIds: Array<string>;
  stores: Array<Store>;

  constructor(
    public navCtrl: NavController,
    public navParams: NavParams,
    private paymentProvider: PaymentProvider,
    private marketProvider: MarketProvider
  ) {
    this.init();
  }

  init() {
    this.subscription = this.marketProvider.storesSubject.subscribe(
      (stores) => {
        this.storeIds = [];
        this.stores = stores;
        for (let store of stores) {
          this.storeIds.push(store.id);
        }
      }
    );
    this.find();
  }

  async find() {
    try {
      if (!this.storeIds || !this.storeIds.length) return;
      const params = {
        storeIds: this.storeIds,
        from: this.from,
        to: this.to,
        status: StatusEnum.APPROVED,
      };
      this.paymentsGroup =
        await this.paymentProvider.getPaymentsForMarketStores(params);

      this.paymentsGroup.forEach((p) => {
        p.Key = this.stores.find((store) => {
          return store.id == p.Key;
        }).name;
      });
      this.dataSource = new MatTableDataSource(this.paymentsGroup);
    } catch (error) {
      this.waiting = false;
      this.error = error;
    }
  }

  seePayments(payments: any[], cardName: string): void {
    this.dataSourcePayments = new MatTableDataSource(payments);
    this.cardName = cardName;
  }

  /**
 * get Full price
 * @param payment 
 * @returns 
 */
  fullPrice = (payment: any) => Math.round(payment.TransactionAmount * DISCOUNT_MENOO);

  /**
   * get discount menoo
   * @param payment 
   * @returns 
   */
  amountMenoo = (payment: any) => Math.round((payment.TransactionAmount * DISCOUNT_MENOO) - payment.TransactionAmount);

  /**
   * get total discounts
   * @param payment 
   * @returns 
   */
  amountDiscounts = (payment: any) => {
    return payment.TotalBilled;
  }

  /**
   * get amount ITAU
   * @param payment 
   * @returns 
   */
  amountITAU = (payment: any) => {
    var total = 0;
    if (payment.Discounts) {
      total = (payment.TransactionAmount * DISCOUNT_MENOO) - payment.Discounts;
    }else{
      total =  (payment.TransactionAmount * DISCOUNT_MENOO);
    }
    return Math.round(total);

  }

  /**
   * Calculate total full price
   * @param payments 
   * @returns 
   */
  totalFullPrice = (payments: any[]) => {
    let total = 0;
    payments.map((payment) => total += this.fullPrice(payment));
    return total;
  }

  /**
   * Calculate total discount menoo
   * @param payments 
   * @returns 
   */
  totalAmountMenoo = (payments: any[]) => {
    let total = 0;
    payments.map((payment) => total += this.amountMenoo(payment));
    return total;
  }

  /**
     * Calculate total discounts
     * @param payments 
     * @returns 
     */
  totalDiscount = (payments: any[]) => {
    let total = 0;
    payments.map((payment) => total += this.amountDiscounts(payment));
    return total;
  }


  /**
  * Calculate total ITAU
  * @param payments 
  * @returns 
  */
  totalITAU = (payments: any[]) => {
    let total = 0;
    payments.map((payment) => total += this.amountITAU(payment));
    return total;
  }



}
