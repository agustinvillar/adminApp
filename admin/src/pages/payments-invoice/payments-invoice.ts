import { Component } from '@angular/core';
import { MatTableDataSource } from '@angular/material';
import { IonicPage, NavController, NavParams } from 'ionic-angular';
import Swal from 'sweetalert2';
import { Store } from '../../models/store';
import { CommonCodeProvider } from '../../providers/common-code/common-code';
import { StoreProvider } from '../../providers/store/store';

@IonicPage()
@Component({
  selector: 'page-payments-invoice',
  templateUrl: 'payments-invoice.html',
})
export class PaymentsInvoicePage {
  store: Store;
  displayedColumns: string[] = [
    'DateCreated',
    'TotalAmount',
    'Tip',
    'Surcharge',
    'Tipo',
    'CardBrand',
    'FeePercent',
    'FeeAmount',
    'AmountToBill',
    'Balance',
  ];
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
  private readonly CASH = 'Efectivo';
  private readonly POS = 'POS';

  constructor(
    public navCtrl: NavController,
    public navParams: NavParams,
    private storeProvider: StoreProvider,
    private commonCodeProvider: CommonCodeProvider
  ) {
    const payments = this.commonCodeProvider.cloneObject(
      this.navParams.get('payments')
    ) as any[];
    this.areInfo = payments && (payments as any[]).length > 0;
    for (const p of payments) {
      p.FeeAmount += p.FeeAmountIva;
      p.FeeAmount = Number(p.FeeAmount).toFixed(2);
      if (p.Method == this.GEOPAY) {
        p.Balance = Number(0);
      } else if (p.Method == this.MERCADO_PAGO) {
        p.Balance = Number(p.AmountToResto).toFixed(2);
      } else if (p.Method == this.CASH || p.Method == this.POS) {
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
      DateCreated: 'Totales',
      TotalAmount: this.totalAmount.toFixed(2),
      Tip: this.totalPropina.toFixed(2),
      Surcharge: this.totalSurcharge.toFixed(2),
      Method: '-',
      CardBrand: '-',
      FeePercent: '-',
      FeeAmount: this.totalFee.toFixed(2),
      AmountToBill: this.totalBill.toFixed(2),
      Balance: this.totalBalance.toFixed(2),
    });
    this.dataSource = new MatTableDataSource(payments);
    this.storeProvider.storeSubject.subscribe((store) => {
      if (store) {
        this.store = store;
      }
    });
  }

  formatCurrency(total: number) {
    const currencyFormat = Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    });
    return currencyFormat.format(total);
  }
  isFooter(element): boolean {
    return element.DateCreated === 'Totales';
  }
  showDiscounts(discounts: any[]): void {
    let html = '<ul style="font-size:18px;">';
    for (const discount of discounts) {
      html += `<li>${discount.Name} - $${discount.Amount}</li>`;
    }
    html += '</ul>';
    Swal({ html: html, heightAuto: false, confirmButtonColor: '#f14c13' });
  }
}
