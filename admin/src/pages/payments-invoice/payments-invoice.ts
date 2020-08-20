import { Component } from '@angular/core';
import { NavController, NavParams, Events, MenuController, ModalController } from 'ionic-angular';
import { MatTableDataSource } from '@angular/material';
import { ModalmessagesPage } from '../modalmessages/modalmessages';
import { StoreProvider } from '../../providers/store/store';
import { Store } from '../../models/store';
import { PaymentProvider } from '../../providers/payment/payment';
import { CommonCodeProvider } from '../../providers/common-code/common-code';
import { LoadingProvider } from '../../providers/loading/loading';

@Component({
  selector: 'page-payments-invoice',
  templateUrl: 'payments-invoice.html',
})
export class PaymentsInvoicePage {

  allBadges: any;
  pinMenu: boolean;
  messageBadge: number = 0;
  store: Store;
  displayedColumns: string[] = ['DateCreated', 'TotalAmount', 'Tip', 'Surcharge', 'Tipo',
    'CardBrand', 'FeePercent', 'FeeAmount', 'AmountToBill', 'Balance'];
  dataSource: MatTableDataSource<any>;
  accountStates: any[];
  areInfo: boolean;
  totalAmount = 0;
  totalPropina = 0;
  totalSurcharge = 0;
  totalFee = 0;
  totalBill = 0;
  totalBalance = 0;

  private readonly MERCADO_PAGO = 'Mercado Pago';
  private readonly GEOPAY = 'Geopay';
  private readonly MENOO_PROVIDER = 'Menoo';

  constructor(public navCtrl: NavController, public navParams: NavParams, public menu: MenuController,
    private events: Events, private storeProvider: StoreProvider, private commonCodeProvider: CommonCodeProvider,
    private modalCtrl: ModalController, private paymentProvider: PaymentProvider, private loader: LoadingProvider) {
    const payments = this.commonCodeProvider.cloneObject(this.navParams.get('payments')) as any[];
    this.areInfo = payments != undefined && (payments as any[]).length > 0;
    for (const p of payments) {



      p.FeeAmount += p.FeeAmountIva;
      p.FeeAmount = Number(p.FeeAmount).toFixed(2);
      if (p.Method == this.GEOPAY) {
        p.Balance = Number(0);
      } else if (p.Method == this.MERCADO_PAGO) {
        p.Balance = Number(p.AmountToResto).toFixed(2);
      } else if (p.Method == this.MENOO_PROVIDER) {
        p.Balance = -Number(p.AmountToBill).toFixed(2);
      }

      this.totalAmount += Number(p.TotalAmount);
      this.totalPropina += Number(p.Tip);
      this.totalSurcharge += Number(p.Surcharge);
      this.totalFee += Number(p.FeeAmount);
      this.totalBill += Number(p.AmountToBill);
      this.totalBalance += Number(p.Balance);
    }
    payments.push({
      DateCreated: "Totales",
      TotalAmount: this.totalAmount.toFixed(2),
      Tip: this.totalPropina.toFixed(2),
      Surcharge: this.totalSurcharge.toFixed(2),
      Method: '-',
      CardBrand: '-',
      FeePercent: '-',
      FeeAmount: this.totalFee.toFixed(2),
      AmountToBill: this.totalBill.toFixed(2),
      Balance: this.totalBalance.toFixed(2),
    })
    this.dataSource = new MatTableDataSource(payments);
    this.events.subscribe('badges', (allbadges) => {
      this.allBadges = allbadges;
    });
    this.storeProvider.storeSubject.subscribe((store) => {
      if (store) {
        this.store = store;
        this.getNewMessages();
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

  formatCurrency(total: number) {
    const currencyFormat = Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', });
    return currencyFormat.format(total);
  }
  isFooter(element): boolean {
    return element.DateCreated === 'Totales';
  }
}
