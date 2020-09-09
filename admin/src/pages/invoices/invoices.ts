import { UserProvider } from './../../providers/user/user';
import { PaymentsInvoicePage } from './../payments-invoice/payments-invoice';
import Swal from 'sweetalert2';
import { LoadingProvider } from './../../providers/loading/loading';
import { PaymentProvider } from './../../providers/payment/payment';
import { Store } from './../../models/store';
import { CommonCodeProvider } from './../../providers/common-code/common-code';
import { StoreProvider } from './../../providers/store/store';
import { Component } from '@angular/core';
import { NavController, NavParams, MenuController, Events, ModalController } from 'ionic-angular';
import { ModalmessagesPage } from '../modalmessages/modalmessages';
import { MatTableDataSource } from '@angular/material';
import moment from 'moment';

@Component({
  selector: 'page-invoices',
  templateUrl: 'invoices.html',
})
export class InvoicesPage {

  allBadges: any;
  pinMenu: boolean;
  messageBadge: number = 0;
  store: Store;
  displayedColumns: string[] = ['Date', 'Descr', 'Facturas', 'Debe', 'Haber', 'Balance'];
  dataSource: MatTableDataSource<any>;
  accountStates: any[];
  payments: any[];
  page: number;
  areInfo: boolean;

  constructor(public navCtrl: NavController, public navParams: NavParams, public menu: MenuController,
    private events: Events, private storeProvider: StoreProvider, private commonCodeProvider: CommonCodeProvider,
    private modalCtrl: ModalController, private paymentProvider: PaymentProvider, private loader: LoadingProvider,
    private userProvider : UserProvider) {
    this.pinMenu = this.userProvider.getPinUnPin();
    this.events.subscribe("pinUnPin", value => {
      this.pinMenu = value;
    });
    this.page = 1;
    this.events.subscribe('badges', (allbadges) => {
      this.allBadges = allbadges;
    });
    this.storeProvider.storeSubject.subscribe((store) => {
      if (store) {
        this.store = store;
        this.getNewMessages();
        this.loader.present('Cargando...');
        this.paymentProvider.getAccountStates(this.store.id).then(res => {
          this.accountStates = this.formatData(res.AccountStates);
          this.areInfo = this.accountStates && this.accountStates.length > 0
          this.payments = res.Payments;
          this.sortAccountStates();
          this.dataSource = new MatTableDataSource(this.accountStates);
          this.loader.dismiss();
        }).catch(() => {
          this.loader.dismiss();
        });
      }
    });
  }

  openMenu() {
    this.menu.open();
  }

  getNewMessages() {
    this.commonCodeProvider.getNewMessages(this.store.id).subscribe(m => {
      this.messageBadge = m.length;
    })
  }

  showMessages() {
    this.messageBadge = 0;
    this.commonCodeProvider.getNewMessages(this.store.id).subscribe(m => {
      m.forEach(mess => {
        this.commonCodeProvider.updateMessageRead(mess);
      })
    })
    let modalMessages = this.modalCtrl.create(ModalmessagesPage, { storeId: this.store.id })
    modalMessages.present();
  }

  seeDetail(invoice): void {
    const payments = this.payments.filter(p => p.InvoiceId == invoice.InvoiceId);
    this.navCtrl.push(PaymentsInvoicePage, { payments: payments });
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
    const currencyFormat = Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', });
    return currencyFormat.format(total);
  }

  nextPage() {
    this.loader.present('Cargando...');
    this.page++;
    this.paymentProvider.getAccountStates(this.store.id, this.page).then(res => {
      const data = this.formatData(res.AccountStates);
      for (const account of data) {
        if (!this.accountStates.some(d => d.AccountStateId == account.AccountStateId))
          this.accountStates.push(account);
      }
      for (const payment of res.Payments) {
        if (!this.payments.some(p => p.PaymentId == payment.PaymentId))
          this.payments.push(payment);
      }
      this.sortAccountStates();
      this.dataSource = new MatTableDataSource(this.accountStates);
      this.loader.dismiss();
    }).catch(() => {
      this.loader.dismiss();
    });
  }

  sortAccountStates() {
    this.accountStates.sort((a1, a2) => {
      return a1.AccountStateId - a2.AccountStateId;
    });
  }

}
