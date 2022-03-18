import { Component, Input } from '@angular/core';
import { MatTableDataSource } from '@angular/material';
import { NavController, NavParams } from 'ionic-angular';
import { Subscription } from 'rxjs';
import { methodName, typeDoc } from '../../app/enums';
import { Store } from '../../models/store';
import { ExportProvider } from '../../providers/export/export';
import { MarketProvider } from '../../providers/market/market';
import { TABLE, TABLE_CONSUMPTION } from '../../providers/message';
import { GroupByField, PaymentDto, ProviderEnum, StatusEnum, TypeDiscount } from './../../providers/API/model/PaymentDto';
import { PaymentProvider } from './../../providers/payment/payment';
import { BinesProvider } from '../../providers/bines/bines';
import { Bines } from '../../models/bines';
import { CREDIT_CARD } from '../../providers/message';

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
    public displayedColumns = ['Key', 'Count', 'TotalFullPrice', 'TotalMenoo', 'TotalBank', 'TotalCoupon', 'TotalPaymentClient', 'TotalMenooIva', 'TotalResto'];
    public error: any;
    public cardName: string;
    public subscription: Subscription;
    public storeIds: Array<string>;
    public stores: Array<Store>;
    public dataSourcePayments: MatTableDataSource<any>
    public displayedColumnsPayments = ['Created', 'paymentTypeInfo', 'TypeName', 'TotalFullPrice', 'Percentage', 'TotalMenoo', 'TotalDiscount', 'TotalDiscountCoupon', 'TotalPayedByClient', 'TotalMenooIva', 'TotalResto'];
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
    ) { }
    async ngOnInit() {
        this.bines = await this.binesProv.getBines();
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

    async setPaymetGroups() {
        await this.paymentsGroup.forEach(async (group) => {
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

    seePayments(payments: any[], cardName: string): void {
        this.dataSourcePayments = new MatTableDataSource(payments);
        this.cardName = cardName;
    }
    /**
     * get Full price
     * @param payment 
     * @returns 
     */
    fullPrice = (payment: PaymentDto) => payment.TransactionAmount
    /**
     * get comission menoo
     * @param payment 
     * @returns 
     */
    amountMenoo = (payment: PaymentDto) => payment.FeeAmount;

    /**
     * get comission menoo (IVA)
     * @param payment 
     * @returns 
     */
    amountMenooIva = (payment: PaymentDto) => payment.MenooAmount;
    /**
     * Amount Bank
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
     * get total payment by Client
     * @param payment 
     * @returns 
     */
    amountPaymentClient = (payment: PaymentDto) => payment.TotalBilled;

    /**
     * get total payment by Client
     * @param payment 
     * @returns 
     */
    amountCommision = (payment: PaymentDto) => payment.FeeInternalAmount;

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
     * Calculate total discount menoo (IvA)
     * @param payments 
     * @returns 
     */
    totalMenooIva = (payments: PaymentDto[]) => {
        let total = 0;
        payments.map((payment) => total += this.amountMenooIva(payment));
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
     * set type service
     * @param type 
     * @returns 
     */
    setType(type: string) {
        if (type == TABLE_CONSUMPTION) {
            return TABLE;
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
                    'Tipo de Servicio': this.setType(item.TypeName),
                    'Full Price': this.fullPrice(item).toFixed(2),
                    '% Comisión': item.MenooPercent + '%',
                    'Comisión': this.amountMenoo(item).toFixed(2),
                    'Dto Banco': '-' + this.amountBank(item).toFixed(2),
                    'Dto Coupón': '-' + this.amountBank(item).toFixed(2),
                    'Total con Dtos': this.amountPaymentClient(item).toFixed(2),
                    'Comisión (Iva Inc)': '-' + this.amountMenooIva(item).toFixed(2),
                    'Ingreso Local': this.amountResto(item).toFixed(2)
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
                    'Comisión': this.totalMenoo(item.Payments).toFixed(2),
                    'Dto Banco': '-' + this.totalBank(item.Payments).toFixed(2),
                    'Dto Cupón': '-' + this.totalCoupon(item.Payments).toFixed(2),
                    'Total con Dtos': this.totalPaymentClient(item.Payments).toFixed(2),
                    'Comisión (Iva Inc)': '-' + this.totalMenooIva(item.Payments).toFixed(2),
                    'Ingreso Local': this.totalResto(item.Payments).toFixed(2)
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
    formatCardType = (type) => type ? type : '';
}