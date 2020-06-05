import { Component } from '@angular/core';
import { NavController, NavParams, ViewController, Loading, LoadingController, Events } from 'ionic-angular';
import { Table } from '../../models/table';
import moment from 'moment';
import { StoreProvider } from '../../providers/store/store';
import { UserProvider } from '../../providers/user/user';
import { TableMovementsProvider } from '../../providers/tableMovements/tableMovements';
import Swal from 'sweetalert2'
import * as firebase from 'firebase/app';
import { PaymentProvider } from '../../providers/payment/payment';
import { TableOpening } from '../../models/tableOpening';
import { OrderProvider } from '../../providers/order/order';
import { GeneralProvider } from '../../providers/API/general/general';
import { TableOpeningFamily } from '../../models/tableOpeningFamily';
import { CashConfirmation } from '../../models/cashConfirmation';
import { ModalPage } from '../abstracts/modal';
import { PaymentOrderType } from '../../app/enums';
import { CustomerNotificationProvider } from '../../providers/customerNotification/customerNotification';

@Component({
  selector: 'page-modal-family-confirmation',
  templateUrl: 'modal-family-confirmation.html',
})
export class ModalFamilyConfirmationPage extends ModalPage {
  table: Table;
  tableOpening: TableOpening;
  tableFamily: TableOpeningFamily;
  timeInTable = "01:25";
  orderTotal: number = 0;
  loading: Loading;
  confirmationCash: CashConfirmation;
  canSendToPending: boolean;
  constructor(public navCtrl: NavController, public navParams: NavParams,
    private storeProvider: StoreProvider, private userProvider: UserProvider,
    public viewCtrl: ViewController, public tableMovementProvider: TableMovementsProvider,
    public paymentProvider: PaymentProvider, public orderProvider: OrderProvider,
    public generalProvider: GeneralProvider, public loadingCtrl: LoadingController, public events: Events,
    public customerNotificationProvider: CustomerNotificationProvider) {
    super(viewCtrl, events)
    this.confirmationCash = navParams.get('toConfirm');
    this.tableFamily = this.tableMovementProvider.getFamilyById(this.confirmationCash.tableOpeningFamilyId);
    if (this.tableFamily) {
      this.orderProvider.getFamilyOrders(this.tableFamily);
      this.tableOpening = this.tableFamily.tableOpenings.find(to => {
        return to.userId == this.confirmationCash.userId && !to.closed;
      });
      this.canSendToPending = this.tableMovementProvider.evaluateIfClose(this.tableFamily, this.tableOpening.userId);
      // Sets the Time in Table with how many hours passed since it opened
      var rightNow = moment(moment(), 'YYYY-MM-DD HH:mm');
      var endTime = rightNow;
      if (this.tableOpening.closed) {
        endTime = moment(this.tableOpening.closedAt, "DD-MM-YYYY HH:mm:ss");
      }
      var startedAt = moment(this.tableOpening.openedAt, "YYYY-MM-DD HH:mm:ss");
      var differenceInHours = Math.floor((endTime.diff(startedAt, 'minutes', true) / 60));
      var differenceInMinutes = (endTime.diff(startedAt, 'minutes', true) % 60).toFixed();
      if (Number(differenceInMinutes) < 10) {
        differenceInMinutes = "0" + differenceInMinutes;
      }
      this.timeInTable = differenceInHours + ":" + differenceInMinutes;
    } else {
      this.tableMovementProvider.batchExecuteConfirmationCash(this.confirmationCash.id, this.tableOpening);
      this.dismiss();
    }
  }

  dismiss() {
    this.loading = this.loadingCtrl.create({
      content: 'Confirmando Pago ...',
    });
    this.loading.present();
    if (this.tableOpening.cashPaymentConfirmed) {
      this.paymentProvider.payWithCash(this.tableOpening.userName, this.tableOpening.totalToPayWithPropina, this.tableOpening.storeId, PaymentOrderType.TABLE_OPENING, this.tableOpening.id).then(paymentId => {
        debugger;
        let closed = this.tableMovementProvider.evaluateIfClose(this.tableFamily, this.tableOpening.userId);
        if (closed) {
          this.tableMovementProvider.transactionFreeTable(this.tableFamily, false, false).then(res => {
            this.executeCloseTableTransaction(closed,paymentId);
            this.userProvider.getCustomer(this.tableOpening.userId).take(1).subscribe(cus => {
              let customer: any = cus;
              this.paymentProvider.add(customer, this.tableOpening, "", null, Number(paymentId));
            });
          }, err => {
            this.showErrorSwal('Error', 'Hubo un problema al intentar liberar la mesa', "error");
            this.loading.dismiss();
          });
        } else {
          this.executeCloseTableTransaction(closed,paymentId);
        }
      }, err => {
        this.showErrorSwal('Error', 'Hubo un problema para procesar el pago en efectivo. Por favor contáctese con soporte técnico', "error");
        this.loading.dismiss();
      });
    } else {
      this.loading.dismiss();
      this.showErrorSwal("Error", "Confirme los pagos en efectivo.", "error");
      return;
    }
  }

  rejectPayment() {
    this.loading = this.loadingCtrl.create({
      content: 'Rechazando Pago ...',
    });
    this.loading.present();
    this.tableMovementProvider.transactionRejectCash(this.tableOpening, this.tableFamily, this.confirmationCash).then(res => {
      this.customerNotificationProvider.notifyCashConfirmationFailed(this.tableOpening.userId);
      this.loading.dismiss();
      this.viewCtrl.dismiss();
    }, err => {
      this.loading.dismiss();
      this.viewCtrl.dismiss();
    });
  }

  sendToPending() {
    this.loading = this.loadingCtrl.create({
      content: 'Mandando a mesas pendientes ...',
    });
    this.loading.present();
    this.tableFamily.pending = true;
    let flag = false;
    if (this.tableFamily && this.tableFamily.tableOpenings) {
      this.tableMovementProvider.addPendingTable(this.tableFamily).then(res => {
        this.tableMovementProvider.flagTableAsPending(this.tableFamily).then(res => {
          this.tableMovementProvider.transactionFreeTable(this.tableFamily, false, false).then(res => {
            this.tableMovementProvider.batchSendOrdersToServedFam(this.tableFamily)
            this.userProvider.batchRemoveCurrentFamilyFromUsers(this.tableFamily);
            this.tableMovementProvider.transactionRejectCash(this.tableOpening, this.tableFamily, this.confirmationCash).then(res => {
              this.loading.dismiss();
              this.viewCtrl.dismiss();
            });
          });
        }, err => {
          this.loading.dismiss();
        })
      });
    }
  }

  executeCloseTableTransaction(closed,paymentId) {
    this.tableMovementProvider.transactionCloseTableOpeningCash(this.tableFamily, this.tableOpening,paymentId, closed).then(res => {
      try {
        this.tableMovementProvider.batchExecuteConfirmationCash(this.confirmationCash.id, this.tableOpening).then(() => {
          this.loading.dismiss();
          this.viewCtrl.dismiss({ confirmationId: this.confirmationCash.id });
        });
      } catch (err) {
        this.loading.dismiss();
      }
    }, err => {
      this.showErrorSwal('Error', 'Hubo un problema para confirmar el pago en efectivo. Por favor contáctese con soporte técnico', "error");
      this.loading.dismiss();
    });
  }

  showErrorSwal(title, msg, type) {
    Swal({
      title: title,
      html: msg,
      type: type,
      showConfirmButton: true,
    });
  }

}
