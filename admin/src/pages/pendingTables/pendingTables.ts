import { Component } from "@angular/core";
import {
  NavController,
  ModalController,
  Events,
  Loading,
  LoadingController,
  IonicPage,
} from "ionic-angular";
import { Store } from "../../models/store";
import { StoreProvider } from "../../providers/store/store";
import { TableOpeningFamily } from "../../models/tableOpeningFamily";
import { TableMovementsProvider } from "../../providers/tableMovements/tableMovements";
import { ModalRestoActivityPage } from "../modalRestoActivity/modalRestoActivity";
import { OrderPage } from "../order/order";
import { UserProvider } from "../../providers/user/user";
import moment from "moment";
import swal from "sweetalert2";
import { TableOpening } from "../../models/tableOpening";
import { PaymentOrderType } from "../../app/enums";
import { PaymentProvider } from "../../providers/payment/payment";
import { BookingProvider } from "../../providers/booking/booking";
import { LoadingProvider } from "../../providers/loading/loading";
import { SRIntegrationProvider } from "../../providers/SRIntegration/SRIntegration";
import {
  ERROR_CASH_REGISTER_IS_CLOSING,
  ERROR_NO_CASH_REGISTER_PAY,
} from "../../providers/errors";
import { CashRegisterProvider } from "../../providers/cashRegister/cashRegister";
import { CommonCodeProvider } from "../../providers/common-code/common-code";

@IonicPage()
@Component({
  selector: "page-pendingTables",
  templateUrl: "pendingTables.html",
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
    public srIntegrationProvider: SRIntegrationProvider,
    private cashRegisterProvider: CashRegisterProvider,
    private commonProvider: CommonCodeProvider
  ) {
    this.store = this.storeProvider.getCurrent();
    this.loading = this.loadingCtrl.create({
      content: "Cargando mesas ...",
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
    });
    this.loading.dismiss();
  }

  async viewMovement(movement: TableOpeningFamily) {
    let modal = this.modalCtrl.create(ModalRestoActivityPage, {
      pending: movement,
      fromPending: true,
    });
    modal.onDidDismiss((data) => {
      if (data != null) {
        if (data.goToOrders == true) {
          this.navCtrl.setRoot(OrderPage, { order: data.order });
        }
      }
    });
    modal.present();
  }

  confirmAllOk() {
    swal({
      type: "info",
      title: "¿Desea confirmar regularidad en todas las mesas?",
      html:
        "Si confirma regularidad no se generará deuda y las mesas serán marcadas como regulares." +
        '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsCancel" type="button" role="button"" class="customSwalBtnRed">' +
        "Cancelar" +
        "</button>" +
        '<button id="btnGiveOptionsOk" type="button" role="button" class="customSwalBtnGreen" >' +
        "Confirmar" +
        "</button><br></div>",
      showCancelButton: false,
      showConfirmButton: false,
    });
    let btn = document.getElementById("btnGiveOptionsOk");
    btn.addEventListener("click", () => {
      this.loadingProvider.present("confirmando...");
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
          this.payWithCashArray(cash, pend).then(() => {
            this.tableMovementsProvider.resolvePending(pend.id);
          });
        } else {
          this.tableMovementsProvider.resolvePending(pend.id);
        }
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
        try {
          let data: any = {
            family: pend.family,
            tOpening: to,
            paymentId: paymentId,
            closed: true,
            isPOs: to.payWithPOS,
          };
          if (this.store.moduleCashRegister) {
            let cashRegister =
              this.cashRegisterProvider.getCurrentCashRegister();
            if (cashRegister && this.store.currentCashRegister) {
              if (cashRegister.isClosing) throw ERROR_CASH_REGISTER_IS_CLOSING;
              data.cashRegisterId = cashRegister.id;
              data.userId = this.userProvider.getCurrentUser().id;
              data.globalRegisterRef = this.store.currentCashRegister.id;
            } else {
              throw ERROR_NO_CASH_REGISTER_PAY;
            }
          }
          const tableFamily =
            await this.tableMovementsProvider.transactionCloseTableOpeningCash(
              data
            );
          await this.srIntegrationProvider.checkSoftRestPayment(
            this.store,
            to,
            tableFamily
          );
          await this.tableMovementsProvider.updateFirebaseIdTableOpeningPayment(
            { paymentId: paymentId, familyId: pend.family.id, toId: to.id }
          );
          let customer = await this.userProvider.getCustomerOnce(to.userId);
          await this.paymentProvider.add({
            user: customer,
            tableOpening: to,
            tableOpeningFamily: pend.family,
            paymentId: Number(paymentId),
          });
        } catch (err) {
          this.commonProvider.showErrorMsg(err);
        }
      });
  }
}
