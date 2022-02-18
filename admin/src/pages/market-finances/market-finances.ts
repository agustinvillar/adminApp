import { Component } from '@angular/core';
import { MatTableDataSource } from '@angular/material';
import { IonicPage, NavController, NavParams } from 'ionic-angular';
import { Subscription } from 'rxjs';
import { Store } from '../../models/store';
import { orderType } from '../../app/enums';
import { PaymentDto, StatusEnum } from '../../providers/API/model/PaymentDto';
import { MarketProvider } from '../../providers/market/market';
import { PaymentProvider } from '../../providers/payment/payment';
import { Payment } from '../../models/payment';

@IonicPage()
@Component({
  selector: 'page-market-finances',
  templateUrl: 'market-finances.html',
})
export class MarketFinancesPage {
  paymentsGroup: {
    Payments: PaymentDto[]; Key: string; Total: any
  }[];
  from = new Date();
  to = new Date();
  waiting: boolean;
  dataSource: MatTableDataSource<{
    Payments: PaymentDto[];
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
  public loader: boolean = false;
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
      this.loader = false;
      if (!this.storeIds || !this.storeIds.length) return;
      this.paymentsGroup = await this.paymentProvider.getPaymentsForMarketStores({
        storeIds: this.storeIds,
        from: this.from,
        to: this.to,
        status: StatusEnum.APPROVED,
      });
      this.paymentsGroup.forEach((p) => {
        p.Key = this.stores.find((store) => {
          return store.id == p.Key;
        }).name;
      });
      this.dataSource = new MatTableDataSource(this.paymentsGroup);
      await this.setPaymetGroups();
    } catch (error) {
      this.waiting = false;
      this.error = error;
    }
  }
  async setPaymetGroups() {
    await this.paymentsGroup.forEach(async (group) => {
      await this.setFullPrice(group.Payments);
    });
    this.loader = true;
    return true;
  }
  async setFullPrice(payments: PaymentDto[]) {
    await payments.map((payment) => {
      let total = 0;
      this.paymentProvider.getPayment(payment.PaymentId).then((data: Payment) => {
        data.taOpening.orders.map((order) => {
          order.items.map((item) => {
            if (order.type == orderType.TakeAway) {
              total += item.priceTA * item.quantity;
            } else {
              total += item.price * item.quantity;
            }
          })
        })
        payment.FullPrice = total;
      });
    });
    return true;
  }
  seePayments(payments: PaymentDto[], cardName: string): void {
    this.dataSourcePayments = new MatTableDataSource(payments);
    this.cardName = cardName;
  }
  /**
   * get Full price
   * @param payment 
   * @returns 
   */
  fullPrice = (payment: PaymentDto) => Math.round(payment.FullPrice);
  /**
   * get discount menoo
   * @param payment 
   * @returns 
   */
  amountMenoo = (payment: PaymentDto) => Math.round(payment.FullPrice - payment.TransactionAmount);
  /**
   * get total discounts
   * @param payment 
   * @returns 
   */
  amountDiscounts = (payment: PaymentDto) => {
    return payment.TotalBilled;
  }
  /**
   * get amount ITAU
   * @param payment 
   * @returns 
   */
  amountITAU = (payment: PaymentDto) => {
    var total = 0;
    if (payment.Discounts) {
      total = payment.FullPrice - payment.Discounts;
    } else {
      total = payment.FullPrice;
    }
    return Math.round(total);
  }
  /**
   * Calculate total full price
   * @param payments 
   * @returns 
   */
  totalFullPrice = (payments: PaymentDto[]) => {
    let total = 0;
    payments.map((payment) => total += this.fullPrice(payment));
    return total;
  }
  /**
   * Calculate total discount menoo
   * @param payments 
   * @returns 
   */
  totalAmountMenoo = (payments: PaymentDto[]) => {
    let total = 0;
    payments.map((payment) => total += this.amountMenoo(payment));
    return total;
  }
  /**
   * Calculate total discounts
   * @param payments 
   * @returns 
   */
  totalDiscount = (payments: PaymentDto[]) => {
    let total = 0;
    payments.map((payment) => total += this.amountDiscounts(payment));
    return total;
  }
  /**
   * Calculate total ITAU
   * @param payments 
   * @returns 
   */
  totalITAU = (payments: PaymentDto[]) => {
    let total = 0;
    payments.map((payment) => total += this.amountITAU(payment));
    return total;
  }
}