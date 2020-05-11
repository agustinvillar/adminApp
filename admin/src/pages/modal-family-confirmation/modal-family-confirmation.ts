import { Component } from '@angular/core';
import { NavController, NavParams, ViewController, Loading, LoadingController } from 'ionic-angular';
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

@Component({
  selector: 'page-modal-family-confirmation',
  templateUrl: 'modal-family-confirmation.html',
})
export class ModalFamilyConfirmationPage {
  table: Table;
  tableOpening: TableOpening;
  tableFamily: TableOpeningFamily;
  timeInTable = "01:25";
  orderTotal: number = 0;
  loading: Loading;
  confirmationCash: CashConfirmation;

  constructor(public navCtrl: NavController, public navParams: NavParams,
    private storeProvider: StoreProvider, private userProvider: UserProvider,
    public viewCtrl: ViewController, public tableMovementProvider: TableMovementsProvider,
    public paymentProvider: PaymentProvider, public orderProvider: OrderProvider,
    public generalProvider: GeneralProvider, public loadingCtrl: LoadingController) {
    this.confirmationCash = navParams.get('toConfirm');
    //DO CHANGES HERE
    this.tableFamily = this.tableMovementProvider.getFamilyById(this.confirmationCash.tableOpeningFamilyId);
    this.orderProvider.getFamilyOrders(this.tableFamily);
    this.tableOpening = this.tableFamily.tableOpenings.find(to => {
      return to.userId == this.confirmationCash.userId && !to.closed;
    });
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
  }

  dismiss() {
    //DO CHANGES HERE
    this.loading = this.loadingCtrl.create({
      content: 'Confirmando Pago ...',
    });
    this.loading.present();
    if (this.tableOpening.cashPaymentConfirmed) {
      this.paymentProvider.confirmPayWithCash(this.tableOpening.id).then(suc => {
        let closed = this.tableMovementProvider.evaluateIfClose(this.tableFamily, this.tableOpening.userId);
        if (closed) {
          this.tableMovementProvider.transactionFreeTable(this.tableFamily, false, false).then(res => {
            this.executeCloseTableTransaction(closed);
          }, err => {
            this.showErrorSwal('Error', 'Ha habido un problema al intentar liberar la mesa', "error");
            this.loading.dismiss();
          });
        } else {
          this.executeCloseTableTransaction(closed);
        }
      }, err => {
        this.showErrorSwal('Error', 'Ha habido un problema para procesar el pago en efectivo por favor contáctese con soporte técnico', "error");
        this.loading.dismiss();
      });
    } else {
      this.loading.dismiss();
      this.showErrorSwal("Error", "Confirme los pagos en efectivo.", "error");
      return;
    }
  }

  executeCloseTableTransaction(closed) {
    this.tableMovementProvider.transactionCloseTableOpeningCash(this.tableFamily, this.tableOpening, closed).then(res => {
      try{
        this.tableMovementProvider.batchOfCloseTableOpeningCash(this.tableOpening, this.confirmationCash.id).then(() => {
          this.loading.dismiss();
          this.viewCtrl.dismiss({confirmationId:this.confirmationCash.id});
        });
      }catch(err){
         //ROLLBACK 
        // this.tableMovementProvider.transactionFreeTable(this.tableFamily, true, this.tableMovementProvider.getRollBackHasWaiter());
        // this.tableMovementProvider.rollBacktransactionCloseTableOpeningCash(this.tableFamily, this.tableOpening, closed);
        this.loading.dismiss();
      }
    }, err => {
      //ROLLBACK 
      if(closed){
        this.tableMovementProvider.transactionFreeTable(this.tableFamily, true, this.tableMovementProvider.getRollBackHasWaiter());
      }
      this.showErrorSwal('Error', 'Ha habido un problema para confirmar el pago en efectivo por favor contáctese con soporte técnico', "error");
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
