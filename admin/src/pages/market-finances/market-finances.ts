import { Component } from '@angular/core';
import { NavController, NavParams } from 'ionic-angular';
import { GroupByField, PaymentDto, ProviderEnum, StatusEnum } from '../../providers/API/model/PaymentDto';
import { MarketProvider } from '../../providers/market/market';
import { MatTableDataSource } from '@angular/material';
import { PaymentProvider } from '../../providers/payment/payment';
/**
 * Generated class for the MarketFinancesPage page.
 *
 * See https://ionicframework.com/docs/components/#navigation for more info on
 * Ionic pages and navigation.
 */

@Component({
  selector: 'page-market-finances',
  templateUrl: 'market-finances.html',
})
export class MarketFinancesPage {
  paymentsGroup: { Payments: PaymentDto, Key: string, Total: any }[];
  from = new Date();
  to = new Date();
  waiting: boolean;
  dataSource: MatTableDataSource<{ Payments: PaymentDto, Key: string, Total: any }>;
  displayedColumns = ['Key', 'Count', 'Total'];
  error: any;
  cardName: string;

  dataSourcePayments: MatTableDataSource<any>
  displayedColumnsPayments = ['Created', 'CardNumber', 'TypeName', 'Total'];

  constructor(public navCtrl: NavController, public navParams: NavParams,
    private marketProvider: MarketProvider,
    private paymentProvider: PaymentProvider) {
    this.init();
  }

  init() {
    this.find();
  }
  
  async find() {
    try {
      this.dataSourcePayments = undefined;
      this.waiting = true;
      const params = {
        from: this.from,
        to: this.to,
        provider: ProviderEnum.GEOPAY,
        status: StatusEnum.APPROVED,
        groupBy: GroupByField.CardBrand
      };
      this.paymentsGroup = await this.paymentProvider.getPaymentsByStore(params);
      this.paymentsGroup.forEach(p => {
        p.Total = this.paymentProvider.toCurrency(p.Total);
      });
      this.dataSource = new MatTableDataSource(this.paymentsGroup);
      this.waiting = false;
    } catch (error) {
      this.waiting = false;
      this.error = error;
    }
  }

  seePayments(payments: any[], cardName: string): void {
    payments.forEach(p => {
      p.TotalCurrency = this.paymentProvider.toCurrency(p.TotalBilled)
      p.CardNumber = p.FirstSixDigits + '******' + p.LastFourDigits;
    });
    this.dataSourcePayments = new MatTableDataSource(payments);
    this.cardName = cardName;
  }
} 