import { PaymentDto, ProviderEnum, StatusEnum, GroupByField } from './../../providers/API/model/PaymentDto';
import { PaymentProvider } from './../../providers/payment/payment';
import { Component, Input } from '@angular/core';
import { NavController, NavParams } from 'ionic-angular';
import { MatTableDataSource } from '@angular/material';
import { MarketProvider } from '../../providers/market/market';
import { Subscription } from 'rxjs';
import { Store } from '../../models/store';
import { methodName, typeDoc } from '../../app/enums';
import { Payment } from '../../models/payment';
import { ExportProvider } from '../../providers/export/export';

@Component({
    selector: 'financial',
    templateUrl: 'financial.html',
})
export class FinancialComponent {
    @Input() isMarket: boolean;
    public paymentsGroup: {
        Payments: PaymentDto[],
        Key: string,
        CommissionTotal: any,
        TotalCommission: any,
        TotalDiscount: any,
        TotalResto: any,
        Total: any,
        TotalBilled: any
    }[];
    public from = new Date();
    public to = new Date();
    public waiting: boolean;
    public dataSource: MatTableDataSource<{
        Payments: PaymentDto[],
        Key: string,
        Total: any
    }>;
    public displayedColumns = ['Key', 'Count', 'TotalFullPrice', 'TotalMenoo', 'TotalBank', 'TotalPaymentClient', 'TotalCommision','TotalResto'];
    public error: any;
    public cardName: string;
    public subscription: Subscription;
    public storeIds: Array<string>;
    public stores: Array<Store>;
    public dataSourcePayments: MatTableDataSource<any>
    public displayedColumnsPayments = ['Created', 'paymentTypeInfo', 'TypeName', 'TotalFullPrice', 'TotalMenoo', 'TotalDiscount', 'TotalPayedByClient', 'TotalCommision' ,'TotalResto'];
    public loader: boolean = false;
    public typeDoc= typeDoc;

    constructor(
        public navCtrl: NavController, 
        public navParams: NavParams,
        private paymentProvider: PaymentProvider,
        private marketProvider: MarketProvider,
        public exportProv: ExportProvider
        ) { }
    ngOnInit() {
        if (this.isMarket) {
            this.subscription = this.marketProvider.storesSubject.subscribe(stores => {
                this.storeIds = [];
                this.stores = stores;
                for (let store of stores) {
                    this.storeIds.push(store.id);
                }
            });
        }
        this.find();
    }
    async find() {
        try {
            this.dataSourcePayments = undefined;
            this.waiting = true;
            this.loader = false;
            if (this.isMarket) await this.findByMarket();
            else await this.findByStore();
            this.waiting = false;
        } catch (error) {
            this.waiting = false;
            this.error = error;
        }
    }
    async findByMarket() {
        this.loader = false;
        if (!this.storeIds || !this.storeIds.length) return;
        const params = {
            storeIds: this.storeIds,
            from: this.from,
            to: this.to,
            status: StatusEnum.APPROVED,
        };
        this.paymentsGroup = await this.paymentProvider.getPaymentsForMarketStores(params);
        this.paymentsGroup.forEach(p => {
            p.Key = this.stores.find(store => {
                return store.id == p.Key;
            }).name;
            p.Total = this.paymentProvider.toCurrency(p.Total);
        });
        this.dataSource = new MatTableDataSource(this.paymentsGroup);
        await this.setPaymetGroups();
    }

    async findByStore() {
        const params = {
            from: this.from,
            to: this.to,
            provider: ProviderEnum.GEOPAY,
            status: StatusEnum.APPROVED,
            groupBy: GroupByField.CardBrand
        };
        this.paymentsGroup = await this.paymentProvider.getPaymentsByStore(params);
        this.dataSource = new MatTableDataSource(this.paymentsGroup);
        await this.setPaymetGroups();
    }
    seePayments(payments: any[], cardName: string): void {
        this.dataSourcePayments = new MatTableDataSource(payments);
        this.cardName = cardName;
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
                        total += item.total
                    })
                })
                payment.FullPrice = total;
            });
        });
        return true;
    }
    /**
     * get Full price
     * @param payment 
     * @returns 
     */
    fullPrice = (payment: PaymentDto) => payment.FullPrice ? payment.FullPrice : payment.TotalBilled;
    /**
     * get discount menoo
     * @param payment 
     * @returns 
     */
    amountMenoo = (payment: PaymentDto) => payment.FeeAmount;
    /**
     * get amount Bank
     * @param payment 
     * @returns 
     */
    amountBank = (payment: PaymentDto) => payment.Discounts;
    /**
     * get total payment by Client
     * @param payment 
     * @returns 
     */
    amountPaymentClient = (payment: PaymentDto) => payment.TotalPayedByClient;

    /**
     * get total payment by Client
     * @param payment 
     * @returns 
     */
     amountCommision = (payment: PaymentDto) => payment.TotalPayedByClient - payment.TotalResto;

    /**
     * get total payment by Client
     * @param payment 
     * @returns 
     */
    amountResto = (payment: PaymentDto) => payment.TotalResto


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
    totalMenoo = (payments: PaymentDto[]) => {
        let total = 0;
        payments.map((payment) => total += this.amountMenoo(payment));
        return total;
    }
    /**
     * Calculate total payment client
     * @param payments 
     * @returns 
     */
    totalPaymentClient = (payments: PaymentDto[]) => {
        let total = 0;
        payments.map((payment) => total += this.amountPaymentClient(payment));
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
    totalResto = (payments: PaymentDto[]) => {
        let total = 0;
        payments.map((payment) => total += this.amountResto(payment));
        return total;
    }
    /**
     * Calculate commision
     * @param payments 
     * @returns 
     */
     totalCommision = (payments: PaymentDto[]) => {
        let total = 0;
        payments.map((payment) => total += this.amountCommision(payment));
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

    /**
   * export report detail
   * @param type 
   */
   async exportDetail(type: typeDoc) {
    {
      let filename = this.cardName.toLowerCase();
      filename = filename.replace(/ /g, "_");
      filename = filename.replace('-', "_");
      let data = [];
      this.dataSourcePayments.filteredData.map((item) => {
        data.push({
          'Fecha/Hora': item.DateCreated,
          'Método de Pago': this.setPaymentMethod(item.MethodName),
          'Tipo': item.TypeName,
          'Full Price': this.fullPrice(item).toFixed(2),
          'Dto Menoo': this.amountMenoo(item).toFixed(2),
          'Dto Banco': this.amountBank(item).toFixed(2),
          'Pago Cliente': this.amountPaymentClient(item).toFixed(2),
          'Comisión': this.amountCommision(item).toFixed(2),
          'Ingreso Local': this.amountResto(item).toFixed(2)
        })
      });
      (type == typeDoc.XLS) ?
        await this.exportProv.excel(data, filename):
        await this.exportProv.csv(data, filename)
    }
  }
  /**
   * export report
   * @param type 
   */
  async exportTotal(type: typeDoc) {
    {
      let data = [];
      this.dataSource.filteredData.map((item) => {
        data.push({
          'Local': item.Key,
          'Cantidad de Pagos': item.Payments.length,
          'Full Price': this.totalFullPrice(item.Payments).toFixed(2),
          'Dto Menoo': this.totalMenoo(item.Payments).toFixed(2),
          'Dto Banco': this.totalBank(item.Payments).toFixed(2),
          'Pago Cliente': this.totalPaymentClient(item.Payments).toFixed(2),
          'Comisión': this.totalCommision(item.Payments).toFixed(2),
          'Ingreso Local': this.totalResto(item.Payments).toFixed(2)
        })
      });
      (type == typeDoc.XLS) ?
      await this.exportProv.excel(data, 'reporte'):
      await this.exportProv.csv(data, 'reporte');
    }
  }
}