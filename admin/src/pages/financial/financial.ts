import { PaymentStatus } from './../../app/enums';
import { PaymentDto, ProviderEnum, StatusEnum, GroupByField } from './../../providers/API/model/PaymentDto';
import { PaymentProvider } from './../../providers/payment/payment';
import { Component } from '@angular/core';
import { NavController, NavParams } from 'ionic-angular';
import { MatTableDataSource } from '@angular/material';

@Component({
  selector: 'page-financial',
  templateUrl: 'financial.html',
})
export class FinancialPage {

  payments: {Payments : PaymentDto, Key : string, Total : number}[];
  from = new Date();
  to = new Date();
  waiting: boolean;
  dataSource: MatTableDataSource<{Payments : PaymentDto, Key : string, Total : number}>;
  displayedColumns = ['Key', 'Count', 'Total'];
  error: any;

  constructor(public navCtrl: NavController, public navParams: NavParams, private paymentProvider: PaymentProvider) {
    this.init();
  }

  init() {
    this.find();
  }

  async find() {
    try {
      this.waiting = true;
      const params = {
        from: this.from,
        to: this.to,
        provider: ProviderEnum.GEOPAY,
        status: StatusEnum.APPROVED,
        groupBy: GroupByField.CardBrand
      };
      this.payments = await this.paymentProvider.getPaymentsByStore(params);
      console.log(this.payments);
      this.dataSource = new MatTableDataSource(this.payments);
      this.waiting = false;
    } catch (error) {
      this.waiting = false;
      this.error = error;
    }
  }

}
