import { Component } from '@angular/core';
import {
  Events,
  IonicPage,
  Loading,
  LoadingController,
  ModalController,
  NavController,
} from 'ionic-angular';
import moment from 'moment';
import swal from 'sweetalert2';
import { PaymentOrderType } from '../../app/enums';
import { Store } from '../../models/store';
import { TableOpening } from '../../models/tableOpening';
import { TableOpeningFamily } from '../../models/tableOpeningFamily';
import { BookingProvider } from '../../providers/booking/booking';
import { LoadingProvider } from '../../providers/loading/loading';
import { BUTTON_CANCEL, BUTTON_CONFIRM, CONFIRM, LOADER_TABLES, TEXT_REGULAR_ALL,  TITLE_REGULAR_ALL } from '../../providers/message';
import { ADMIN_PAGES } from '../../providers/pages';
import { PaymentProvider } from '../../providers/payment/payment';
import { SRIntegrationProvider } from '../../providers/SRIntegration/SRIntegration';
import { StoreProvider } from '../../providers/store/store';
import { TableMovementsProvider } from '../../providers/tableMovements/tableMovements';
import { UserProvider } from '../../providers/user/user';

@IonicPage()
@Component({
  selector: 'page-pendingTables',
  templateUrl: 'pendingTables.html',
})
export class PendingTablesPage {
  public store: Store;
  public pendingTables;
  loading: Loading;
  booking;
  constructor(
    public navCtrl: NavController,
    public storeProvider: StoreProvider,
    public tableMovementsProvider: TableMovementsProvider,
    public modalCtrl: ModalController,
    public events: Events,
    public loadingCtrl: LoadingController,
    public userProvider: UserProvider,
    private paymentProvider: PaymentProvider,
    private bookingProvider: BookingProvider,
    private loadingProvider: LoadingProvider,
    public srIntegrationProvider: SRIntegrationProvider
  ) {
    this.store = this.storeProvider.getCurrent();
    this.loading = this.loadingCtrl.create({
      content: LOADER_TABLES,
    });
    this.loading.present();
    this.filterTheCorrectPendings();
  }
  async filterTheCorrectPendings() {
    this.storeProvider.getPendingTables().subscribe((res) => {
      this.pendingTables = res.sort((a, b) => {
        if (moment(a.family.openedAt) > moment(b.family.openedAt)) return 1;
        if (moment(a.family.openedAt) < moment(b.family.openedAt)) return -1;
        return 0;
      });
      this.pendingTables = this.pendingTables.filter((item)=>item.pending ? item : false);
    });
    this.loading.dismiss();
  }
  async viewMovement(movement: TableOpeningFamily) {
    let modal = this.modalCtrl.create(ADMIN_PAGES.MODAL_RESTO_ACTIVITY_PAGE, {
      pending: movement,
      fromPending: true,
    });
    modal.onDidDismiss((data) => {
      if (data != null) {
        if (data.goToOrders == true) {
          this.navCtrl.setRoot(ADMIN_PAGES.ORDER_PAGE, {
            order: data.order
          });
        }
      }
      this.filterTheCorrectPendings();
    });
    modal.present();
  }
  async confirmAllOk() {
    swal({
      type: 'info',
      title: TITLE_REGULAR_ALL,
      html: `${TEXT_REGULAR_ALL}
        <br><br><div class="swalButtonContainer"><button id="btnGiveOptionsCancel" type="button" role="button"" class="customSwalBtnRed">
        ${BUTTON_CANCEL}
        </button>
        <button id="btnGiveOptionsOk" type="button" role="button" class="customSwalBtnGreen" >
        ${BUTTON_CONFIRM}
        </button><br></div>`,
      showCancelButton: false,
      showConfirmButton: false,
    });
    let btn = document.getElementById('btnGiveOptionsOk');
    btn.addEventListener('click', async () => {
      this.loadingProvider.present(CONFIRM);
      swal.close();
      for (let pend of this.pendingTables) {
        pend.family.pending = false;
        let cash = [];
        for (let to of pend.family.tableOpenings) {
          if (
            !to.paymentId ||
            (to.confirmationCash && !to.cashPaymentConfirmed)
          ) {
            cash.push(to);
          }
        }
        if (cash.length > 0) {
          await this.payWithCashArray(cash, pend);
        }
        this.tableMovementsProvider.resolvePending(pend.id);
      }
      this.loadingProvider.dismiss();
    });
    let btn2 = document.getElementById('btnGiveOptionsCancel');
    btn2.addEventListener('click', (e: Event) => {
      swal.close();
    });
  }
  payWithCashArray(toOpenings, pend) {
    if (toOpenings.length == 0) {
      return;
    } else {
      if (pend.family.bookingId) {
        this.booking = this.bookingProvider.getBookingByIdMemory(
          pend.family.bookingId
        );
      }
      this.tableMovementsProvider.evaluateCulteryInFamily(pend.family, null);
      this.tableMovementsProvider.prepareForCashPayment(toOpenings[0]);
      let pay = this.tableMovementsProvider.calculateTotalToPay(
        toOpenings[0],
        pend.family.hasActiveBookOrders
      );
      if (pay > 0) {
        return this.payWithCash(toOpenings[0], pend).then(() => {
          toOpenings = toOpenings.filter((a) => {
            return a.id != toOpenings[0].id;
          });
          this.payWithCashArray(toOpenings, pend);
        });
      } else {
        toOpenings = toOpenings.filter((a) => {
          return a.id != toOpenings[0].id;
        });
        this.payWithCashArray(toOpenings, pend);
      }
    }
  }
  payWithCash(to: TableOpening, pend) {
    const total = to.totalToPayWithPropina;
    return this.paymentProvider
      .payWithCash(to, total, PaymentOrderType.TABLE_OPENING, pend.family)
      .then(async (paymentId) => {
        const tableFamily =
          await this.tableMovementsProvider.transactionCloseTableOpeningCash(
            pend.family,
            to,
            paymentId,
            true,
            to.payWithPOS
          );
        await this.srIntegrationProvider.checkSoftRestPayment(
          this.store,
          to,
          tableFamily
        );
        await this.tableMovementsProvider.updateFirebaseIdTableOpeningPayment(
          paymentId,
          pend.family.id,
          to.id
        );
        let customer = await this.userProvider.getCustomerOnce(to.userId);
        await this.paymentProvider.add({
          user: customer,
          tableOpening: to,
          tableOpeningFamily: pend.family,
          paymentId: Number(paymentId),
        });
      });
  }
  getTotalTip(movement) {
    let totalTip = 0;
    movement.family.tableOpenings.forEach((taOp) => {
        totalTip += taOp.propina;
    });
    if (!isNaN(totalTip)) {
        return totalTip;
    }
    return 0;
}
}