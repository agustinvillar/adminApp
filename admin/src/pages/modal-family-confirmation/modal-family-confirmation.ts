import { Component } from '@angular/core';
import { NavController, NavParams, ViewController, Loading, LoadingController, Events } from 'ionic-angular';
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
import { Subscription } from 'rxjs';
import { TableOpening } from '../../models/tableOpening';
import { OrderProvider } from '../../providers/order/order';
import { orderStatus } from '../../app/enums';
import { GeneralProvider } from '../../providers/API/general/general';
import { ModalPage } from '../abstracts/modal';
import { PageTypeInterface } from '../interfaces/pageType';
import * as Enums from '../../app/enums';

@Component({
  selector: 'page-modal-family-confirmation',
  templateUrl: 'modal-family-confirmation.html',
})
export class ModalFamilyConfirmationPage extends ModalPage implements PageTypeInterface {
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
  orderTotal: number = 0;
  loading: Loading;

  constructor(public navCtrl: NavController, public navParams: NavParams,
    private storeProvider: StoreProvider, private userProvider: UserProvider,
    public viewCtrl: ViewController, public tableMovementProvider: TableMovementsProvider,
    public paymentProvider: PaymentProvider, public orderProvider: OrderProvider,
    public generalProvider: GeneralProvider, public loadingCtrl: LoadingController, public events: Events) {
    super(viewCtrl, events)
    this.tableOpening = navParams.get('tableOpening');
    this.orderProvider.getOrdersForTable(this.tableOpening.id, this.tableOpening).then(res => {
      this.tableOpening = res;
      for (let order of this.tableOpening.orders) {
        if (order.status != orderStatus.Cancelado) {
          for (let item of order.items) {
            this.orderTotal = this.orderTotal + item.price;
          }
        }
      }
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

  dismiss() {
    this.loading = this.loadingCtrl.create({
      content: 'Confirmando Pago ...',
    });
    let batch = firebase.firestore().batch();
    if (this.tableOpening.confirmationCash) {
      if (this.tableOpening.confirmationCash) {
        if (this.tableOpening.cashPaymentConfirmed) {
          this.loading.present();
          this.generalProvider.getServerIncremental().then(incre => {
            this.generalProvider.getServerTime().then(time => {
              this.paymentProvider.confirmPayWithCash(this.tableOpening.id).then(suc => {
                this.tableMovementProvider.updateTableFamilyWithTableOpening(this.tableOpening, this.store, incre, time).then(res => {
                  this.tableMovementProvider.setTableOpeningCashConfirmed(this.tableOpening, batch);
                  batch.commit().then(res => {
                    this.tableMovementProvider.removeCurrentFamilyFromUser(this.tableOpening.userId);
                    this.loading.dismiss();
                    this.viewCtrl.dismiss({ to: this.tableOpening });

                  })
                }, err => {
                  this.loading.dismiss();
                  this.showErrorSwal("Error", "No se pudo liberar la mesa.", "error");
                  return;
                });
              }, err => {
                this.showErrorSwal('Error', err, 'error');
                this.loading.dismiss();
                this.viewCtrl.dismiss();
              });
            });
          });
        } else {
          this.showErrorSwal("Error", "Confirme los pagos en efectivo.", "error");
          return;
        }
      }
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

  getType() {
    return Enums.PageType.Modal
  }

}
