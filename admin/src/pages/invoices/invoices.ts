import { Component, ViewChild } from '@angular/core';
import { MatPaginator, MatTableDataSource } from '@angular/material';
import { IonicPage, NavController, NavParams } from 'ionic-angular';
import moment from 'moment';
import { AdminPayment } from '../../models/adminPayment';
import { AdminPaymentsProvider } from '../../providers/adminOrders/adminPayments';
import { CommonCodeProvider } from '../../providers/common-code/common-code';
import { ADMIN_PAGES } from '../../providers/pages';
import { Store } from './../../models/store';
import { LoadingProvider } from './../../providers/loading/loading';
import { PaymentProvider } from './../../providers/payment/payment';
import { StoreProvider } from './../../providers/store/store';

@IonicPage()
@Component({
  selector: 'page-invoices',
  templateUrl: 'invoices.html',
})
export class InvoicesPage {
  store: Store;
  displayedColumns: string[] = [
    'Date',
    'Descr',
    'Facturas',
    'Debe',
    'Haber',
    'Balance',
  ];
  displayedColumnsAdmin: string[] = [
    'Date',
    'Serie',
    'Client',
    'RUT',
    'Method',
    'Status',
    'Total',
  ];
  dataSource: MatTableDataSource<any>;
  adminDataSource: MatTableDataSource<any>;
  accountStates: any[];
  payments: any[];
  page: number;
  areInfo: boolean;
  segments: any = { MENOO: 'MENOO', ADMIN: 'GESTION' };
  currentSegment: any = this.segments.MENOO;
  allAdminInvoices: Array<AdminPayment>;
  pageSize: number = 25;
  length: number;

  @ViewChild(MatPaginator) paginator2: MatPaginator;
  constructor(
    public navCtrl: NavController,
    public navParams: NavParams,
    private storeProvider: StoreProvider,
    private paymentProvider: PaymentProvider,
    private loader: LoadingProvider,
    private adminPaymentsProvider: AdminPaymentsProvider,
    private commonProvider: CommonCodeProvider,
  ) {

    this.adminPaymentsProvider.getAllInvoices().then(res => {
      this.allAdminInvoices = res;
      this.areInfo = Boolean(this.allAdminInvoices.length);
      this.length = Math.round(this.allAdminInvoices.length / this.pageSize);
      this.paginate();
    })
    this.page = 1;
    this.storeProvider.storeSubject.subscribe((store) => {
      if (store) {
        this.store = store;
        this.loader.present('Cargando...');
        this.paymentProvider
          .getAccountStates(this.store.id)
          .then((res) => {
            this.accountStates = this.formatData(res.AccountStates);
            this.areInfo = this.accountStates && this.accountStates.length > 0;
            this.payments = res.Payments;
            this.sortAccountStates();
            this.dataSource = new MatTableDataSource(this.accountStates);
            this.loader.dismiss();
          })
          .catch(() => {
            this.loader.dismiss();
          });
      }
    });

  }


  paginate() {
    let multiply = 1;
    if (this.page > 1) multiply = this.page * this.pageSize;
    let newArray = this.commonProvider.cloneArray(this.allAdminInvoices);
    let paginatedArray = newArray.slice(multiply, multiply + this.pageSize);
    this.adminDataSource = new MatTableDataSource(paginatedArray);
    
  }

  changeSegments() {
    this.page = 1;
  }

  seeDetail(invoice): void {
    const payments = this.payments.filter(
      (p) => p.InvoiceId == invoice.InvoiceId
    );
    this.navCtrl.push(ADMIN_PAGES.PAYMENTS_INVOICE_PAGE, {
      payments: payments,
    });
  }

  formatData(data: any[]) {
    for (let i = 0; i < data.length; i++) {
      const d = data[i];
      d.BalanceOk = d.Balance > 0;
      d.Balance = this.formatCurrency(d.Balance);
      d.Debe = this.formatCurrency(d.Debe);
      d.Haber = this.formatCurrency(d.Haber);
      d.Date = moment(d.Date).format('DD/MM/YYYY HH:mm');
    }
    return data;
  }

  formatCurrency(total: number) {
    const currencyFormat = Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    });
    return currencyFormat.format(total);
  }

  nextPageAdmin() {
    this.loader.present('Cargando...');
    this.page++;
    this.paginate();
    this.loader.dismiss();
  }

  nextPage() {
    this.loader.present('Cargando...');
    this.page++;
    this.paymentProvider
      .getAccountStates(this.store.id, this.page)
      .then((res) => {
        const data = this.formatData(res.AccountStates);
        for (const account of data) {
          if (
            !this.accountStates.some(
              (d) => d.AccountStateId == account.AccountStateId
            )
          )
            this.accountStates.push(account);
        }
        for (const payment of res.Payments) {
          if (!this.payments.some((p) => p.PaymentId == payment.PaymentId))
            this.payments.push(payment);
        }
        this.sortAccountStates();
        this.dataSource = new MatTableDataSource(this.accountStates);
        this.loader.dismiss();
      })
      .catch(() => {
        this.loader.dismiss();
      });
  }

  sortAccountStates() {
    this.accountStates.sort((a1, a2) => {
      return a1.AccountStateId - a2.AccountStateId;
    });
  }
}
