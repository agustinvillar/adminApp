import { Component } from '@angular/core';
import { MatTableDataSource } from '@angular/material';
import { IonicPage, NavController, NavParams } from 'ionic-angular';
import { Subscription } from 'rxjs';
import { Store } from '../../models/store';
import { methodName, typeDoc } from '../../app/enums';
import { PaymentDto, StatusEnum, TypeDiscount } from '../../providers/API/model/PaymentDto';
import { MarketProvider } from '../../providers/market/market';
import { PaymentProvider } from '../../providers/payment/payment';
import { Payment } from '../../models/payment';
import { ExportProvider } from '../../providers/export/export';
import { BinesProvider } from '../../providers/bines/bines';
import { Bines } from '../../models/bines';
import { CREDIT_CARD } from '../../providers/message';

@IonicPage()
@Component({
    selector: 'page-market-finances',
    templateUrl: 'market-finances.html',
})
export class MarketFinancesPage {
    public paymentsGroup: {
        Payments: PaymentDto[];
        Key: string;
        Total: any
    }[];
    public from = new Date();
    public to = new Date();
    public waiting: boolean;
    public dataSource: MatTableDataSource<{
        Payments: PaymentDto[];
        Key: string;
        Total: any;
    }>;
    public displayedColumns = ['Key', 'Count', 'FullPrice', 'TotalMenoo', 'TotalBank', 'TotalCoupon', 'Total', 'TotalMarket'];
    public error: any;
    public cardName: string;
    public dataSourcePayments: MatTableDataSource<any>;
    public displayedColumnsPayments = ['Created', 'CardNumber', 'TypeName', 'FullPrice', 'TotalMenoo', 'TotalBank', 'TotalCoupon', 'Total', 'TotalMarket'];
    public subscription: Subscription;
    public storeIds: Array<string>;
    public stores: Array<Store>;
    public loader: boolean = false;
    public typeDoc = typeDoc;
    public bines: Bines[] = [];

    constructor(
        public navCtrl: NavController,
        public navParams: NavParams,
        private paymentProvider: PaymentProvider,
        private marketProvider: MarketProvider,
        public exportProv: ExportProvider,
        public binesProv: BinesProvider
    ) {
        this.init();
    }
    async init() {

        this.bines = await this.binesProv.getBines();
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
            await this.setCardType(group.Payments);
        });
        this.loader = true;
        return true;
    }

    async setCardType(payments: PaymentDto[]) {
        await payments.map(async (payment) => {
            if (payment.MethodName == methodName.TARJETA) {
                payment.CardType = await this.getTypeCard(payment.FirstSixDigits) || CREDIT_CARD;
            }
        })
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
        if (total < 0) {
            total = 0;
        }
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
    amountBank = (payment: PaymentDto) => {
        let total = 0;
        if (payment.Lines) {
            payment.Lines.map((item) => {
                if (item.Type == TypeDiscount.CREDIT_CARD) {
                    total += item.Amount;
                }
            });
        }
        return total;
    };

    /**
     * get amount Coupon
     * @param payment 
     * @returns 
     */
    amountCoupon = (payment: PaymentDto) => {
        let total = 0;
        if (payment.Lines) {
            payment.Lines.map((item) => {
                if (item.Type == TypeDiscount.COUPON) {
                    total += item.Amount;
                }
            });
        }
        return total;
    };
    /**
     * get amount Market
     * @param payment 
     * @returns 
     */
    amountMarket = (payment: PaymentDto) => {

        let percentage = 0;

        if (payment.Lines) {
            payment.Lines.map((item) => {
                if (item.Type == TypeDiscount.CREDIT_CARD) {
                    percentage = (this.fullPrice(payment) * Number(item.Description.match(/(\d+)/g)) / 100)
                }
            });
        }

        return this.fullPrice(payment) - percentage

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
    totalMenoo = (payments: PaymentDto[]) => {
        let total = 0;
        payments.map((payment) => total += this.amountMenoo(payment));
        return total;
    }
    /**
     * Calculate total discounts
     * @param payments 
     * @returns 
     */
    totalDiscounts = (payments: PaymentDto[]) => {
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
     * Calculate total coupon
     * @param payments 
     * @returns 
     */
    totalCoupon = (payments: PaymentDto[]) => {
        let total = 0;
        payments.map((payment) => total += this.amountCoupon(payment));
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
                    'Método de Pago': this.setPaymentMethod(item.MethodName) + ' '+ this.formatCardType(item.CardType),
                    'Tipo': item.TypeName,
                    'Full Price': this.fullPrice(item).toFixed(2),
                    'Dto Menoo': '-' + this.amountMenoo(item).toFixed(2),
                    'Dto Banco': '-' + this.amountBank(item).toFixed(2),
                    'Dto Cupón': '-' + this.amountCoupon(item).toFixed(2),
                    'Total con Dto': this.amountDiscounts(item).toFixed(2),
                    'Total Mercado': this.amountMarket(item).toFixed(2)
                })
            });
            (type == typeDoc.XLS) ?
                await this.exportProv.excel(data, filename) :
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
                    'Dto Menoo': '-' + this.totalMenoo(item.Payments).toFixed(2),
                    'Dto Banco': '-' + this.totalBank(item.Payments).toFixed(2),
                    'Dto Cupón': '-' + this.totalCoupon(item.Payments).toFixed(2),
                    'Total con Dto': this.totalDiscounts(item.Payments).toFixed(2),
                    'Total Mercado': this.totalMarket(item.Payments).toFixed(2)
                })
            });
            (type == typeDoc.XLS) ?
                await this.exportProv.excel(data, 'reporte') :
                await this.exportProv.csv(data, 'reporte');
        }
    }

    /**
     * get type card
     * @param code 
     * @returns 
     */
     getTypeCard = async (code: string) => await this.binesProv.getType(this.bines, code);


     /**
      * Show/Hide Card type
      * @param type 
      * @returns 
      */
     formatCardType = (type) => type ? type: '';
}
