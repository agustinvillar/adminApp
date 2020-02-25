import { Component } from '@angular/core';
import { NavController, NavParams, ViewController } from 'ionic-angular';
import { Table } from '../../models/table';
import { Store } from '../../models/store';
import moment from 'moment';
import { StoreProvider } from '../../providers/store/store';
import { UserProvider } from '../../providers/user/user';
import { User } from '../../models/user';
import { TableMovementsProvider } from '../../providers/tableMovements/tableMovements';
import Swal from 'sweetalert2'
import * as firebase from 'firebase/app';
import { PaymentProvider } from '../../providers/payment/payment';
import { Subscribable } from 'rxjs/Observable';
import { Subscription } from 'rxjs';
import { TableOpening } from '../../models/tableOpening';
import { OrderProvider } from '../../providers/order/order';

/**
 * Generated class for the ModalFamilyConfirmationPage page.
 *
 * See https://ionicframework.com/docs/components/#navigation for more info on
 * Ionic pages and navigation.
 */
@Component({
  selector: 'page-modal-family-confirmation',
  templateUrl: 'modal-family-confirmation.html',
})
export class ModalFamilyConfirmationPage {
  table: Table;
  tableOpening: TableOpening;
  timeInTable = "01:25";
  tablesCollection: Array<TableOpening>;
  selectedTable: number;
  tables: Array<Table>;
  store: Store;
  user: User;
  selectedWaiter: any;
  subscription: Subscription;

  constructor(public navCtrl: NavController, public navParams: NavParams,
    private storeProvider: StoreProvider, private userProvider: UserProvider,
    public viewCtrl: ViewController, public tableMovementProvider: TableMovementsProvider,
    public paymentProvider: PaymentProvider, public orderProvider: OrderProvider) {
    this.tableOpening = navParams.get('tableOpening');
    this.orderProvider.getOrdersForTable(this.tableOpening.id, this.tableOpening).then(res => {
      this.tableOpening = res;
    })
    this.table = navParams.get('table');
    this.selectedTable = this.tableOpening.tableNumber;
    this.store = this.storeProvider.getCurrent();
    this.userProvider.getCurrent().take(1).subscribe(usu => {
      this.user = usu;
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

  ionViewDidLoad() {
    console.log('ionViewDidLoad ModalFamilyConfirmationPage');
  }

  dismiss() {
    let batch = firebase.firestore().batch();
    let arrayTo = [];
    if (this.tableOpening.confirmationCash) {
      if (this.tableOpening.confirmationCash) {
        if (this.tableOpening.cashPaymentConfirmed) {
          arrayTo.push(this.tableOpening.id);
          this.tableMovementProvider.setTableOpeningCashConfirmed(this.tableOpening, batch);
        } else {
          this.showErrorSwal("Error", "confirme los pagos en efectivo", "error");
          return;
        }
      }
    }
    // this.tableMovementProvider.setTableFamilyReceipt(this.tableOpeningFamily,batch);
    if (arrayTo.length > 0) {
      this.paymentProvider.confirmPayWithCash(arrayTo).then(suc => {
        batch.commit().then(res => {
          this.viewCtrl.dismiss({ to: this.tableOpening });
        })
      }, err => {
        this.showErrorSwal('Error', err, 'error');
        this.viewCtrl.dismiss();
      });
    }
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
