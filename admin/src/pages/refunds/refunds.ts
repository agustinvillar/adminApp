import { Component } from '@angular/core';
import { MatTableDataSource } from '@angular/material';
import { AlertController, Events, IonicPage } from 'ionic-angular';
import * as Enums from '../../app/enums';
import moment from 'moment';
import Swal from 'sweetalert2';
import { Order } from '../../models/order';
import { Store } from '../../models/store';
import { GeneralProvider } from '../../providers/API/general/general';
import {
    MethodEnum,
    PaymentDto,
    StatusEnum,
} from '../../providers/API/model/PaymentDto';
import { CommonCodeProvider } from '../../providers/common-code/common-code';
import {
    ERROR_NOT_LOAD_PAYMENT_DATA,
    ERROR_NOT_REFUND,
    WARNING_REFUND_QUESTION,
} from '../../providers/errors';
import { LogProvider } from '../../providers/log/log';
import { OrderProvider } from '../../providers/order/order';
import { SettingProvider } from '../../providers/setting/setting';
import { StoreProvider } from '../../providers/store/store';
import { TableMovementsProvider } from '../../providers/tableMovements/tableMovements';
import { UserProvider } from '../../providers/user/user';
import { LoadingProvider } from './../../providers/loading/loading';
import { PaymentProvider } from './../../providers/payment/payment';
import { PricesProvider } from './../../providers/prices/prices';
import { SwalProvider } from '../../providers/swall/swall';
import { RETURN_IN_PROCESS, SUCCESS_REFUND } from '../../providers/message';

@IonicPage()
@Component({
    selector: 'page-refunds',
    templateUrl: 'refunds.html',
})
export class RefundsPage {
    get paymentStatus() {
        return StatusEnum;
    }
    get paymentMethod() {
        return MethodEnum;
    }
    from: Date;
    to: Date;
    store: Store;
    hasError: boolean;
    lastUpdated: string;
    selectedIndex: number = -1;
    dataAux: PaymentDto[];
    searchTerm: string;
    orders: any;
    dataSource: MatTableDataSource<PaymentDto>;
    displayedColumns = [
        'Method',
        'Card',
        'Type',
        'Status',
        'DateCreated',
        'Refund',
        'ShowItems',
        'Total',
        'Billed',
    ];
    waiting = false;
    constructor(
        private paymentProvider: PaymentProvider,
        private loading: LoadingProvider,
        public events: Events,
        public userProvider: UserProvider,
        public logProvider: LogProvider,
        public generalProvider: GeneralProvider,
        public storeProvider: StoreProvider,
        public commonProvider: CommonCodeProvider,
        public tableMovementsProvider: TableMovementsProvider,
        public orderProvider: OrderProvider,
        public alertCtrl: AlertController,
        public settingsProvider: SettingProvider,
        public priceServ: PricesProvider,
        public swalProv: SwalProvider
    ) {
        this.store = storeProvider.getCurrent();
        this.from = new Date();
        this.to = new Date();
        this.find();
    }
    find() {
        this.waiting = true;
        this.paymentProvider
            .getPaymentsByStore({
                from: this.from,
                to: this.to
            })
            .then((payments) => {
                payments.sort(function (a, b) {
                    if (
                        moment(a.DateCreated, 'DD/MM/YYYY HH:mm') <
                        moment(b.DateCreated, 'DD/MM/YYYY HH:mm')
                    ) {
                        return 1;
                    }
                    if (
                        moment(a.DateCreated, 'DD/MM/YYYY HH:mm') >
                        moment(b.DateCreated, 'DD/MM/YYYY HH:mm')
                    ) {
                        return -1;
                    }
                    return 0;
                });
                this.dataAux = payments;
                this.dataSource = new MatTableDataSource(payments);
                this.waiting = false;
                this.lastUpdated = this.generalProvider
                    .getCalculatedTime()
                    .format('DD/MM/YYYY HH:mm');
            })
            .catch((e) => {
                console.log(e);
            });
    }
    showItems(paymentId) {
        this.waiting = true;
        this.paymentProvider
            .getPaymentItemsFirebase(paymentId)
            .then((res) => {
                this.waiting = false;
                const payment = res.payment;
                const tOpening: any = res.entity;
                tOpening.orders ? (this.orders = tOpening.orders) : (this.orders = []);
                this.swalProv.createDetailToShow(this.orders, tOpening, payment);
            })
            .catch(() => {
                this.waiting = false;
                Swal({
                    type: 'error',
                    title: ERROR_NOT_LOAD_PAYMENT_DATA,
                    confirmButtonClass: 'swal-ok',
                });
            });
    }
    highlight(row) {
        this.selectedIndex = row.PaymentId;
    }
    
    async refund(payment: PaymentDto) {
        this.commonProvider.showConfirmationSwal(WARNING_REFUND_QUESTION, () => {
            let sub = this.userProvider.getCurrent().subscribe(async (user) => {
                if (user.isSuperUser) {
                    /**
                     * Check password super admin
                     */
                     await this.checkPassword(payment);
                }else{
                    /**
                     * Return payment
                     */
                    await this.refundFlow(payment);
                };
                sub.unsubscribe();
            });
        });
    }
    async refundFlow(payment) {

        try {
            this.loading.present(RETURN_IN_PROCESS);
            await this.paymentProvider.refund(payment.PaymentId);
            this.storeProvider.updateTakeAwayStatus(
                payment.EntityFirebaseId,
                Enums.orderStatus.Reembolsado
            );
            let order: Order =
                await this.orderProvider.getOrderByTableOpeningId(
                    payment.EntityFirebaseId
                );
            if (order.orderType == Enums.orderType.Mesa)
                await this.tableMovementsProvider.updateCancelTableOpeningFamilyStatus(
                    order.tableOpeningFamilyId
                );
            const payments = await this.paymentProvider.getPaymentsByStore({
                from: this.from,
                to: this.to,
            });
            payments.sort(function (a, b) {
                if (
                    moment(a.DateCreated, 'DD/MM/YYYY HH:mm') <
                    moment(b.DateCreated, 'DD/MM/YYYY HH:mm')
                ) {
                    return 1;
                }
                if (
                    moment(a.DateCreated, 'DD/MM/YYYY HH:mm') >
                    moment(b.DateCreated, 'DD/MM/YYYY HH:mm')
                ) {
                    return -1;
                }
                return 0;
            });
            this.loading.dismiss();
            Swal({
                title: SUCCESS_REFUND,
                type: 'success',
                showConfirmButton: true,
            });
            this.dataSource = new MatTableDataSource(payments);
        } catch (e) {
            this.loading.dismiss();
            Swal({
                title: ERROR_NOT_REFUND,
                type: 'warning',
                showConfirmButton: true,
            });
        }

    }
    cleanSearch(): void {
        this.searchTerm = '';
        this.dataSource = new MatTableDataSource(this.dataAux);
    }
    onSearchChange() {
        const search = this.searchTerm.trim();
        if (search == '') return this.cleanSearch();
        const result = this.dataAux.filter((d) => {
            return (
                (d.User && d.User.Email && d.User.Email.includes(search)) ||
                (d.User && d.User.Name && d.User.Name.includes(search)) ||
                (d.User && d.User.Phone && d.User.Phone.includes(search))
            );
        });
        this.dataSource = new MatTableDataSource(result);
    }
    /**
     * Check Password admin
     */
    async checkPassword(payment: PaymentDto) {
        const alert = await this.alertCtrl.create({
            title: 'Ingrese su contraseña',
            inputs: [{
                name: 'password',
                type: 'text',
                placeholder: '',
            }],
            buttons: [
                {
                    text: 'Cancelar',
                    role: 'cancel',
                    handler: () => {
                        alert.dismiss();
                    }
                }, {
                    text: 'Siguiente',
                    handler: (res) => {
                        if (res && res.password) {
                            this.settingsProvider.checkPassword(res.password, 'discountCreation').then(() => {
                                alert.dismiss();

                                /**
                                 * Return payment
                                 */
                                this.refundFlow(payment);

                            }).catch((e) => {

                                /**
                                 * Hide modal
                                 */
                                this.showErrorMsg(e);
                                alert.dismiss();
                                this.find();
                            })
                        }else{
                            alert.present();
                        }
                    }
                }]
        });
        await alert.present()
    }
    showErrorMsg(error: string) {
        Swal({
            type: 'error',
            title: error,
            heightAuto: false,
        });
    }
}