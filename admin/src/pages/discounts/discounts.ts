import { LoadingProvider } from './../../providers/loading/loading';
import { StoreProvider } from './../../providers/store/store';
import { PaymentProvider } from './../../providers/payment/payment';
import { Component } from "@angular/core";
import { Store } from '../../models/store';
import { MatTableDataSource } from '@angular/material';
import moment from 'moment';

@Component({
    selector: 'page-discounts',
    templateUrl: 'discounts.html',
})

export class DiscountsPage {

    to: Date;
    from: Date;
    store: Store;

    displayedColumns: string[] = ['Name', 'Total', 'Cantidad', 'Detalle'];
    dataSource: MatTableDataSource<any>;

    dataSourceAux: MatTableDataSource<any>;
    displayedColumnsAux: string[] = ['Name', 'Amount', 'ClientAmount', 'CardBrand', 'ConsumptionType', 'Date'];

    showDetail: boolean;

    constructor(private paymentsProvider: PaymentProvider, private storeProvider: StoreProvider,
        private loader: LoadingProvider) {
        this.store = storeProvider.getCurrent();
    }

    async getDiscounts() {
        try {
            this.loader.present('Cargando...');
            const result = await this.paymentsProvider.getDiscounts(this.store.id, this.from, this.to);

            for (const group of result.Groups)
                for (const discount of group.Discounts)
                    discount.Date = moment(discount.Date).format('DD/MM/YYYY HH:mm');

            this.dataSource = new MatTableDataSource(result.Groups);
            this.showDetail = false;
            
        } catch (error) {
            console.error(error);
        } finally {
            this.loader.dismiss();
        }
    }
    seeDetail(discounts: {
        Name: string, Amount: number, Type: number,
        CardBrand: string, ClientAmount: number,
        ConsumptionType: string, Date: any
    }[]): void {
        this.dataSourceAux = new MatTableDataSource(discounts);
        this.showDetail = true;
    }
}