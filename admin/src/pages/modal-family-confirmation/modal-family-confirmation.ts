import { Component } from '@angular/core';
import {
  Events,
  IonicPage,
  Loading,
  LoadingController,
  NavController,
  NavParams,
  ViewController,
} from 'ionic-angular';
import moment from 'moment';
import { Subscription } from 'rxjs';
import Swal from 'sweetalert2';
import { PaymentOrderType, userType } from '../../app/enums';
import { CashConfirmation } from '../../models/cashConfirmation';
import { Order } from '../../models/order';
import { Store } from '../../models/store';
import { Table } from '../../models/table';
import { TableOpening } from '../../models/tableOpening';
import { TableOpeningFamily } from '../../models/tableOpeningFamily';
import { GeneralProvider } from '../../providers/API/general/general';
import { BookingProvider } from '../../providers/booking/booking';
import { CommonCodeProvider } from '../../providers/common-code/common-code';
import { CustomerNotificationProvider } from '../../providers/customerNotification/customerNotification';
import {
  PAY_WITH_CASH_CONTACT_SUPPORT,
  PAY_WITH_CASH_PAYMENT_ALREADY_EXISTS,
} from '../../providers/errors';
import { LoadingProvider } from '../../providers/loading/loading';
import { OrderProvider } from '../../providers/order/order';
import { PaymentProvider } from '../../providers/payment/payment';
import { SRIntegrationProvider } from '../../providers/SRIntegration/SRIntegration';
import { StoreProvider } from '../../providers/store/store';
import { TableMovementsProvider } from '../../providers/tableMovements/tableMovements';
import { UserProvider } from '../../providers/user/user';
import { ModalPage } from '../abstracts/modal';
import { PricesProvider } from '../../providers/prices/prices';
import { SettingProvider } from './../../providers/setting/setting';
import { SoundsProvider } from '../../providers/sounds/sounds';

@IonicPage()
@Component({
  selector: 'page-modal-family-confirmation',
  templateUrl: 'modal-family-confirmation.html',
})
export class ModalFamilyConfirmationPage extends ModalPage {
  table: Table;
  tableOpening: TableOpening;
  tableFamily: TableOpeningFamily;
  timeInTable = '01:25';
  orderTotal: number = 0;
  loading: Loading;
  confirmationCash: CashConfirmation;
  canSendToPending: boolean;
  surcharge: number;
  surchargeEnabled: boolean;
  ordersToPayAll: Array<Order>;
  subscription: Subscription;
  listenToSubscription: boolean = true;
  discountPicked: any = -1;
  store: Store;
  originalPayByClient: number;
  cardDiscounts = [];
  isWaiter: boolean = true;

  constructor(
    public navCtrl: NavController,
    public navParams: NavParams,
    public userProvider: UserProvider,
    public viewCtrl: ViewController,
    public tableMovementProvider: TableMovementsProvider,
    public paymentProvider: PaymentProvider,
    public orderProvider: OrderProvider,
    public generalProvider: GeneralProvider,
    public loadingCtrl: LoadingController,
    public events: Events,
    public customerNotificationProvider: CustomerNotificationProvider,
    public settingsProvider: SettingProvider,
    public bookingProvider: BookingProvider,
    public commonCodeProvider: CommonCodeProvider,
    public storeProvider: StoreProvider,
    public srIntegrationProvider: SRIntegrationProvider,
    public tableMovementsProvider: TableMovementsProvider,
    public loadingProvider: LoadingProvider,
    public priceServ: PricesProvider,
    public soundsProv: SoundsProvider
  ) {
    super(viewCtrl, events);
    this.isWaiter =
      this.userProvider.getCurrentUser().userType == userType.waiter;
    this.surcharge = this.settingsProvider.getSurcharge();
    this.surchargeEnabled = this.settingsProvider.getSurchargeEnabled();
    this.confirmationCash = navParams.get('toConfirm');
    this.store = this.storeProvider.getCurrent();
    this.getDiscounts();
    this.subscription = this.tableMovementProvider
      .getFamilyByIdSubscription(this.confirmationCash.tableOpeningFamilyId)
      .subscribe((res) => {
        let aux: any = res;
        if (this.listenToSubscription) {
          this.tableFamily = aux;
          if (this.tableFamily) {
            this.orderProvider.getFamilyOrders(this.tableFamily);
            this.tableOpening = this.tableFamily.tableOpenings.find((to) => {
              return to.userId == this.confirmationCash.userId && !to.closed;
            });
            if (!this.tableOpening) {
              this.dismiss();
            } else {
              if (this.tableOpening.closed) {
                endTime = moment(
                  this.tableOpening.closedAt,
                  'DD-MM-YYYY HH:mm:ss'
                );
              }
              if (this.tableOpening.payingForAll) {
                this.tableMovementsProvider.calculateTotalToPayFamily(
                  this.tableFamily
                );
                this.ordersToPayAll = [];
                this.tableFamily.tableOpenings.forEach((to) => {
                  if (
                    !to.closed &&
                    (to.paidByOther || to.payingForAll) &&
                    to.orders
                  ) {
                    this.commonCodeProvider.concatArray(
                      this.ordersToPayAll,
                      to.orders
                    );
                  }
                });
              }
              this.originalPayByClient = this.tableOpening.totalPaidByClient;
              this.canSendToPending =
                this.tableMovementProvider.evaluateIfClose(
                  this.tableFamily,
                  this.tableOpening.userId,
                  false
                );
              // Sets the Time in Table with how many hours passed since it opened
              var rightNow = this.generalProvider.getCalculatedTime();
              var endTime = rightNow;
              var startedAt = moment(
                this.tableOpening.openedAt,
                'YYYY-MM-DD HH:mm:ss'
              );
              var differenceInHours = Math.floor(
                endTime.diff(startedAt, 'minutes', true) / 60
              );
              var differenceInMinutes = (
                endTime.diff(startedAt, 'minutes', true) % 60
              ).toFixed();
              if (Number(differenceInMinutes) < 10) {
                differenceInMinutes = '0' + differenceInMinutes;
              }
              this.timeInTable = differenceInHours + ':' + differenceInMinutes;
            }
          } else {
            this.dismiss();
          }
        }
      });
  }

  dismiss(confId?) {
    if (this.loading) this.loading.dismiss();
    if (this.subscription) this.subscription.unsubscribe();
    this.viewCtrl.dismiss({ confirmationId: confId ? confId : null });
  }

  calculatePosDiscount() {
    if (Number(this.discountPicked) >= 0) {
      this.loadingProvider.present('Cargando descuento');
      let cardDiscount = this.store.cardDiscounts[this.discountPicked];
      this.paymentProvider
        .getDiscountsCard(
          this.originalPayByClient,
          cardDiscount.number,
          this.store.id,
          1
        )
        .then((res) => {
          let discounts = res;
          this.tableOpening.discounts = discounts;
          this.tableMovementProvider.calculateTotalToPayFamily(
            this.tableFamily
          );
          this.loadingProvider.dismiss();
        });
    } else {
      this.tableOpening.discounts = null;
      this.tableMovementProvider.calculateTotalToPayFamily(this.tableFamily);
    }
  }

  getDiscounts() {
    let canPush;
    if (this.store.cardDiscounts) {
      for (let i = 0; i < this.store.cardDiscounts.length; i++) {
        canPush = true;
        for (let n = 0; n < this.cardDiscounts.length; n++) {
          if (
            this.store.cardDiscounts[i].acquirer ==
              this.cardDiscounts[n].acquirer &&
            this.store.cardDiscounts[i].discountPercent ==
              this.cardDiscounts[n].discountPercent
          ) {
            canPush = false;
          }
        }
        if (canPush) {
          this.cardDiscounts.push(this.store.cardDiscounts[i]);
        }
      }
    }
  }

  confirmPayment() {
    this.listenToSubscription = false;
    this.showConfirmationSwal('con la confirmación del pago', () => {
      this.loading = this.loadingCtrl.create({
        content: 'Confirmando Pago ...',
      });
      this.tableOpening.cashPaymentConfirmed = true;
      this.loading.present();
      const total = this.originalPayByClient;
      const cardBin = this.cardDiscounts[this.discountPicked]
        ? this.cardDiscounts[this.discountPicked].number
        : undefined;
      this.paymentProvider
        .payWithCash(
          this.tableOpening,
          total,
          PaymentOrderType.TABLE_OPENING,
          this.tableFamily,
          cardBin
        )
        .then(
          (paymentId) => {
            let closed = this.tableMovementProvider.evaluateIfClose(
              this.tableFamily,
              this.tableOpening.userId,
              this.tableOpening.payingForAll
            );
            if (closed) {
              this.tableMovementProvider
                .transactionFreeTable(this.tableFamily, false, false)
                .then(
                  async (res) => {
                    await this.executeCloseTableTransaction(
                      closed,
                      paymentId,
                      this.tableOpening.payWithPOS
                    );
                    this.dismiss();
                    this.loading.dismiss();

                  },
                  () => {
                    this.listenToSubscription = true;
                    this.showErrorSwal(
                      'Error',
                      'Hubo un problema al intentar liberar la mesa',
                      'error'
                    );
                    this.loading.dismiss();
                  }
                );
            } else {
              this.executeCloseTableTransaction(
                closed,
                paymentId,
                this.tableOpening.payWithPOS
              );
              this.dismiss();
              this.loading.dismiss();
            }
            this.soundsProv.soundStopped();
          },
          (err) => {
            this.listenToSubscription = true;
            if (err && err.error && err.error.Code && err.error.Code == 100) {
              this.showErrorSwal(
                'Error',
                PAY_WITH_CASH_PAYMENT_ALREADY_EXISTS,
                'error'
              );
              this.dismiss();
              this.loading.dismiss();
            } else {
              this.showErrorSwal(
                'Error',
                PAY_WITH_CASH_CONTACT_SUPPORT,
                'error'
              );
              this.loading.dismiss();
            }
          }
        );
    });
  }

  rejectPayment() {
    this.listenToSubscription = false;
    this.showConfirmationSwal('con el rechazo del pago', () => {
      this.loading = this.loadingCtrl.create({
        content: 'Rechazando Pago ...',
      });
      this.loading.present();
      this.tableMovementProvider
        .transactionRejectCash(
          this.tableOpening,
          this.tableFamily,
          this.confirmationCash
        )
        .then(
          (res) => {
            if (this.tableOpening.payWithPOS) {
              this.customerNotificationProvider.notifyPOSConfirmationFailed(
                this.tableOpening.userId
              );
            } else {
              this.customerNotificationProvider.notifyCashConfirmationFailed(
                this.tableOpening.userId
              );
            }
            this.dismiss();
          },
          (err) => {
            this.listenToSubscription = true;
            this.loading.dismiss();
          }
        );
    });
  }

  sendToPending() {
    this.listenToSubscription = false;
    this.showConfirmationSwal('y mandar la mesa a pendiente', () => {
      this.loading = this.loadingCtrl.create({
        content: 'Mandando a mesas pendientes ...',
      });
      this.loading.present();
      this.tableFamily.pending = true;
      if (this.tableFamily && this.tableFamily.tableOpenings) {
        this.tableMovementProvider.evaluateCulteryInFamily(
          this.tableFamily,
          this.tableOpening
        );
        this.tableMovementProvider.calculateTotalToPayFamily(this.tableFamily);
        this.tableMovementProvider
          .flagTableAsPending(this.tableFamily, this.userProvider.getCurrentUser())
          .then((res) => {
            this.tableMovementProvider.addPendingTable(this.tableFamily).then(
              (res) => {
                this.tableMovementProvider
                  .transactionFreeTable(this.tableFamily, false, false)
                  .then((res) => {
                    this.tableMovementProvider.batchSendOrdersToServedFam(
                      this.tableFamily
                    );
                    this.userProvider.batchRemoveCurrentFamilyFromUsers(
                      this.tableFamily
                    );
                    this.tableMovementProvider
                      .transactionRejectCash(
                        this.tableOpening,
                        this.tableFamily,
                        this.confirmationCash
                      )
                      .then((res) => {
                        this.dismiss();
                      });
                  });
              },
              (err) => {
                this.listenToSubscription = true;
                this.loading.dismiss();
              }
            );
          });
      }
    });
  }

  executeCloseTableTransaction(closed, paymentId, isPOs) {
    this.tableMovementProvider
      .transactionCloseTableOpeningCash(
        this.tableFamily,
        this.tableOpening,
        paymentId,
        closed,
        isPOs
      )
      .then(
        async (tableFamily) => {
          try {
            let store = this.storeProvider.getCurrent();
            await this.srIntegrationProvider.checkSoftRestPayment(
              store,
              this.tableOpening,
              tableFamily
            );
            await this.tableMovementProvider.batchExecuteConfirmationCash(
              this.confirmationCash.id,
              this.tableOpening.payingForAll
                ? this.ordersToPayAll
                : this.tableOpening.orders
            );
            /*let customer = await this.userProvider.getCustomerOnce(
              this.tableOpening.userId
            );*/
            this.tableOpening.storeLogoImage = store.logoImage;
            /*await this.paymentProvider.add({
              user: customer,
              tableOpening: this.tableOpening,
              tableOpeningFamily: this.tableFamily,
              paymentId: Number(paymentId),
              paidAll: this.ordersToPayAll,
            });*/
            await this.loading.dismiss();
            this.dismiss(this.confirmationCash.id);
          } catch (err) {
            this.loading.dismiss();
          }
        },
        (err) => {
          if (err.error == '100') {
            this.dismiss();
          } else {
            this.showErrorSwal('Error', PAY_WITH_CASH_CONTACT_SUPPORT, 'error');
          }
          this.loading.dismiss();
        }
      );
  }

  showErrorSwal(title, msg, type) {
    Swal({
      title: title,
      html: msg,
      type: type,
      showConfirmButton: true,
    });
  }

  showConfirmationSwal(title, callback) {
    this.commonCodeProvider.showConfirmationSwal(
      '¿Seguro que desea proseguir ' + title + '?',
      callback
    );
  }
}
