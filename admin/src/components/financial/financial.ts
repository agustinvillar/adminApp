import { PaymentDto, ProviderEnum, StatusEnum, GroupByField, MethodEnum } from './../../providers/API/model/PaymentDto';
import { PaymentProvider } from './../../providers/payment/payment';
import { Component, Input } from '@angular/core';
import { NavController, NavParams } from 'ionic-angular';
import { MatTableDataSource } from '@angular/material';
import { MarketProvider } from '../../providers/market/market';
import { Subscription } from 'rxjs';
import { Store } from '../../models/store';

@Component({
    selector: 'financial',
    templateUrl: 'financial.html',
})
export class FinancialComponent {
    @Input() isMarket: boolean;
    paymentsGroup: { Payments: PaymentDto, Key: string, TotalCommission: any, TotalDiscount: any, TotalResto: any, Total: any }[];
    from = new Date();
    to = new Date();
    waiting: boolean;
    dataSource: MatTableDataSource<{ Payments: PaymentDto, Key: string, Total: any }>;
    displayedColumns = ['Key', 'Count', 'TotalCommission', 'TotalDiscount', 'TotalResto', 'Total'];
    error: any;
    cardName: string;
    subscription: Subscription;
    storeIds: Array<string>;
    stores: Array<Store>;

    dataSourcePayments: MatTableDataSource<any>
    displayedColumnsPayments = ['Created', 'paymentTypeInfo', 'TypeName', 'FeeInternalAmount', 'TotalCupon', 'TotalResto', 'Total'];

    constructor(public navCtrl: NavController, public navParams: NavParams,
        private paymentProvider: PaymentProvider, private marketProvider: MarketProvider) {

    }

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
        this.init();
    }

    init() {
        this.find();
    }

    ionViewWillLeave() {
        if (this.subscription) this.subscription.unsubscribe();
    }

    async find() {
        try {
            this.dataSourcePayments = undefined;
            this.waiting = true;
            if (this.isMarket) await this.findByMarket();
            else await this.findByStore();
            this.waiting = false;
        } catch (error) {
            this.waiting = false;
            this.error = error;
        }
    }

    async findByMarket() {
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
        this.paymentsGroup.forEach(p => {
            p.Total = this.paymentProvider.toCurrency(p.Total);
            p.TotalCommission = this.paymentProvider.toCurrency(p.TotalCommission);
            p.TotalDiscount = this.paymentProvider.toCurrency(p.TotalDiscount);
            p.TotalResto = this.paymentProvider.toCurrency(p.TotalResto);
        });
        this.dataSource = new MatTableDataSource(this.paymentsGroup);
    }

    seePayments(payments: any[], cardName: string): void {
        payments.forEach(p => {
            debugger;
            console.log(p);
            p.TotalCurrency = this.paymentProvider.toCurrency(p.TotalDevolution)
            p.TotalCommission = this.paymentProvider.toCurrency(p.FeeInternalAmount)
            p.CuponTotal = this.paymentProvider.toCurrency(p.Discounts)
            p.RestoTotal = this.paymentProvider.toCurrency(p.TotalResto)
            p.PaymentInfo = p.MethodName;
        });
        this.dataSourcePayments = new MatTableDataSource(payments);
        this.cardName = cardName;
    }

}
