import { Component } from '@angular/core';
import { MatTableDataSource } from '@angular/material';
import { IonicPage, NavController, NavParams } from 'ionic-angular';
import { Subscription } from 'rxjs';
import { Store } from '../../models/store';
import { orderType, methodName } from '../../app/enums';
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
  displayedColumns = ['Key', 'Count', 'FullPrice', 'TotalMenoo', 'TotalBank', 'Total', 'TotalMarket'];
  error: any;
  cardName: string;
  dataSourcePayments: MatTableDataSource<any>;
  displayedColumnsPayments = ['Created', 'CardNumber', 'TypeName', 'FullPrice', 'TotalMenoo', 'TotalBank', 'Total', 'TotalMarket'];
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
        if (payment.PaymentId == 11070) {
          console.log(data);
        }
        data.taOpening.orders.map((order) => {
          order.items.map((item) => {
            if (order.type == orderType.TakeAway) {
              total += item.priceTA * item.quantity;
            } else {
              total += item.price * item.quantity;
            }
            if (item.options) {
              item.options.map((opt) => {
                total += opt.price * item.quantity
              });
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
  fullPrice = (payment: PaymentDto) => payment.FullPrice ? payment.FullPrice : (payment.TransactionAmount + payment.RestoPercent);
  /**
   * get discount menoo
   * @param payment 
   * @returns 
   */
  amountMenoo = (payment: PaymentDto) => {

    let total = this.fullPrice(payment) - payment.TransactionAmount;
    if (total < 0) { total = 0; }
    return total;

  };
  /**
   * get total discounts
   * @param payment 
   * @returns 
   */
  amountDiscounts = (payment: PaymentDto) => payment.TotalBilled;
  
  /**
   * get amount Bank
   * @param payment 
   * @returns 
   */
  amountBank = (payment: PaymentDto) => payment.Discounts;

  /**
   * get amount Market
   * @param payment 
   * @returns 
   */
  amountMarket = (payment: PaymentDto) => this.fullPrice(payment) - payment.Discounts;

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
   * Calculate total Bank
   * @param payments 
   * @returns 
   */
  totalBank = (payments: PaymentDto[]) => {
    let total = 0;
    payments.map((payment) => total += this.amountBank(payment));
    return total;
  }

  /**
   * Calculate total Market
   * @param payments 
   * @returns 
   */
  totalMarket = (payments: PaymentDto[]) => {
    let total = 0;
    payments.map((payment) => total += this.amountMarket(payment));
    return total;
  }

  /**
   * set name payment method
   * @param type 
   * @returns 
   */
  setPaymentMethod(type: string) {
    if (type == methodName.TARJETA) {
      return methodName.ONLINE;
    }
    return type;
  }
}