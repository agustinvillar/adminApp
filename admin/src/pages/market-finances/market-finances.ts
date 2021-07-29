import { Component } from '@angular/core';
import { MatTableDataSource } from '@angular/material';
import { IonicPage, NavController, NavParams } from 'ionic-angular';
import { Subscription } from 'rxjs';
import { Store } from '../../models/store';
import { PaymentDto, StatusEnum } from '../../providers/API/model/PaymentDto';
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
  displayedColumns = ['Key', 'Count', 'Total'];
  error: any;
  cardName: string;

  dataSourcePayments: MatTableDataSource<any>;
  displayedColumnsPayments = ['Created', 'CardNumber', 'TypeName', 'Total'];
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
        p.Total = this.paymentProvider.toCurrency(p.Total);
      });
      this.dataSource = new MatTableDataSource(this.paymentsGroup);
    } catch (error) {
      this.waiting = false;
      this.error = error;
    }
  }

  seePayments(payments: any[], cardName: string): void {
    payments.forEach((p) => {
      p.TotalCurrency = this.paymentProvider.toCurrency(p.TotalBilled);
      p.PaymentInfo = p.MethodName;
    });
    this.dataSourcePayments = new MatTableDataSource(payments);
    this.cardName = cardName;
  }
}
