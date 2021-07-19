import { BillingInfo } from "./../../models/billingInfo";
import { LoadingProvider } from "./../../providers/loading/loading";
import { PaymentOrderType } from "./../../app/enums";
import { PaymentProvider } from "./../../providers/payment/payment";
import { Component, HostListener, ViewChild } from "@angular/core";
import {
  NavController,
  ModalController,
  ToastController,
  Toast,
  AlertCmp,
  AlertController,
  Select,
  IonicPage,
} from "ionic-angular";
import { TableMovementsProvider } from "../../providers/tableMovements/tableMovements";
import { Order } from "../../models/order";
import { Store } from "../../models/store";
import { TableOpening } from "../../models/tableOpening";
import { OrderPage } from "../order/order";
import { Events } from "ionic-angular";
import { TableOpeningFamily } from "../../models/tableOpeningFamily";
import { UserProvider } from "../../providers/user/user";
import { Table } from "../../models/table";
import { CommonCodeProvider } from "../../providers/common-code/common-code";
import { StoreProvider } from "../../providers/store/store";
import { User } from "../../models/user";
import { BookingProvider } from "../../providers/booking/booking";
import * as moment from "moment";
import { ModalLogPage } from "../modalLog/modalLog";
import Swal from "sweetalert2";
import { OrderProvider } from "../../providers/order/order";
import { GeneralProvider } from "../../providers/API/general/general";
import { NotificationBadgesProvider } from "../../providers/notificationBadges/notificationBadges";
import * as Enums from "../../app/enums";
import { LogProvider } from "../../providers/log/log";
import { AngularFirestore } from "angularfire2/firestore";
import { CAN_SWITCH_TABLE } from "../../providers/constants";
import { SRIntegrationProvider } from "../../providers/SRIntegration/SRIntegration";
import { ModalManualTablePage } from "../modal-manual-table/modal-manual-table";
import { AdminOrdersProvider } from "../../providers/adminOrders/adminOrders";
import { AdminTableOrder } from "../../models/adminTableOrder";
import { ModalAdministrateTablePage } from "../modal-administrate-table/modal-administrate-table";
import { ModalPayAdminOrderPage } from "../modal-pay-admin-order/modal-pay-admin-order";
import { ModalAddOrderPage } from "../modal-add-order/modal-add-order";
import { MSG_NO_CONSUMPTION_WARNING } from "../../providers/errors";
import { ReviewsModalPage } from "../modal-reviews/modalreviews";
import * as Error from "../../providers/errors";
import { GiftedProduct } from "../../models/giftedProduct";
import { Subscription } from "rxjs";
import { AdminPaymentsProvider } from "../../providers/adminOrders/adminPayments";
import { PrintProvider } from "../../providers/print/print";
import { CashRegisterProvider } from "../../providers/cashRegister/cashRegister";
import { ADMIN_PAGES } from "../../providers/pages";

@IonicPage()
@Component({
  selector: "page-restoActivity",
  templateUrl: "restoActivity.html",
})
export class RestoActivityPage {
  @ViewChild("mySelect") selectRef: Select;

  orders: Array<Order>;
  tablesCollection: Array<TableOpening>;
  tablesCollectionFamily: Array<TableOpeningFamily>;
  storeTables: Array<Table>;
  selectedMovement: any;
  selectedTable: Table;
  store: Store;
  user: User;
  selectedWaiter: any;
  changeTableNum: number;
  freeTables: Array<Table> = null;
  changedTable: boolean = false;
  timeInTable: string;
  resValue: number;
  firstInit: boolean = false;
  selectedOrderArray: Array<Order>;
  searchingData: boolean;
  hasActivity: boolean = true;
  selected: boolean;
  toast: Toast;
  canSwitchTables: boolean = CAN_SWITCH_TABLE;
  surcharge: number;
  public reloadTimer: any = 0;
  timerInterval;
  listenToSubscription: boolean = true;
  userTypes = Enums.userType;
  billingInfo: BillingInfo;
  waiters: Array<User>;

  foodAverage: number = 0;
  serviceAverage: number = 0;
  priceAverage: number = 0;
  hygieneAverage: number = 0;
  showFeedback: boolean = false;
  hasTableModule: boolean = false;
  canBillAndClose: boolean = true;

  selectOptions = {
    title: "Mozos",
  };
  adminOrders: Array<AdminTableOrder>;
  giftUsed: GiftedProduct;
  subscriptions: Array<Subscription>;
  cutleryAlertInProgress: boolean;
  orderStatus = Enums.AdminOrderStatus;

  @HostListener("document:click", ["$event"])
  andClickEvent(event) {
    if (event.srcElement.classList.contains("square-container")) {
      this.selectTable(null);
    }
  }

  constructor(
    public nav: NavController,
    public tableMovementsProvider: TableMovementsProvider,
    public modalCtrl: ModalController,
    public events: Events,
    public userProvider: UserProvider,
    public storeProvider: StoreProvider,
    public afs: AngularFirestore,
    public bookingProvider: BookingProvider,
    public toastCtrl: ToastController,
    public commonCodeProvider: CommonCodeProvider,
    public loading: LoadingProvider,
    private generalProvider: GeneralProvider,
    public notificationBadgesProvider: NotificationBadgesProvider,
    private paymentProvider: PaymentProvider,
    public logProvider: LogProvider,
    public orderProvider: OrderProvider,
    public alertCtrl: AlertController,
    public srIntegrationProvider: SRIntegrationProvider,
    public adminOrdersProvider: AdminOrdersProvider,
    public adminPaymentProvider: AdminPaymentsProvider,
    private printProvider: PrintProvider,
    private cashRegisterProvider: CashRegisterProvider
  ) {
    this.billingInfo = {
      CountBooking: 0,
      CountTableOpening: 0,
      CountTakeAway: 0,
      TotalCash: 0,
      TotalDay: 0,
      TotalOnline: 0,
      TotalPOS: 0,
      TotalTableOpenings: 0,
      TotalTakeAway: 0,
      TotalTips: 0,
    };

    this.toast = this.toastCtrl.create({
      message: "¡Cambios Guardados!",
      duration: 3000,
      position: "middle",
    });

    this.selectedTable = null;
    this.subscriptions = [];
    let sub1 = this.userProvider.authenticated.subscribe((res) => {
      this.user = res;
    });
    this.subscriptions.push(sub1);
    this.tablesCollectionFamily =
      this.tableMovementsProvider.getFamilyInitiated();
    let sub2 = this.storeProvider.storeSubject.subscribe((store) => {
      if (store) {
        this.store = store;
        this.hasTableModule =
          this.commonCodeProvider.hasAdminModule(
            this.store,
            Enums.AdminModulesIds.GESTION
          ) && this.store.moduleManualTables;
        this.getActivity();
        this.convertToStoreTables();
        this.firstInit = true;
        this.freeTables = this.storeProvider.getFreeTables();
        if (this.selectedTable) {
          let filter = this.storeTables.filter((table) => {
            return table.numberId == this.selectedTable.numberId;
          });
          if (filter && filter[0]) {
            this.selectedTable = filter[0];
            if (!this.selectedTable.hasMovement) {
              this.searchingData = false;
            } else {
              this.checkIfMovement();
            }
          }
        }
        this.userProvider.getWaitersOnce(this.store.id).then((res) => {
          let aux: any = res;
          this.waiters = aux;
        });
      }
    });
    this.subscriptions.push(sub2);
    let sub3 = this.orderProvider.tableOrdersSubject.subscribe((orders) => {
      this.orders = orders;
      this.getFamilyOrders();
    });
    this.subscriptions.push(sub3);
    let sub4 = this.tableMovementsProvider.tableSubject.subscribe(
      (tableOpeningFamilyArray) => {
        this.tablesCollectionFamily = tableOpeningFamilyArray;
        if (this.selectedTable && this.listenToSubscription) {
          this.checkIfMovement();
        }
        this.giftUsed = this.checkActiveGiftedProducts();
        if (this.giftUsed) {
          this.askForGifts(this.tablesCollectionFamily);
        }
      }
    );
    this.subscriptions.push(sub4);
    let sub5 = this.adminOrdersProvider.adminTableOrdersSubject.subscribe(
      (res) => {
        this.adminOrders = res;
        if (this.selectedTable) {
          this.checkIfMovement();
        }
      }
    );
    this.subscriptions.push(sub5);
    this.initializeFeedback();
    this.loading.dismiss();
    // TODO report by most sale item
  }

  askForGifts(movements) {
    let canAsk = false;
    if (this.giftUsed) {
      for (let movement of movements) {
        if (
          !movement.giftsQty &&
          !movement.closed &&
          !this.cutleryAlertInProgress
        ) {
          this.cutleryAlertInProgress = true;
          canAsk = true;
          for (let tableOp of movement.tableOpenings) {
            canAsk =
              canAsk && !tableOp.confirmationCash && !tableOp.isPayingFlow;
          }
          if (canAsk)
            return this.administrateTable(movement, () => {
              setTimeout(() => {
                this.cutleryAlertInProgress = false;
                this.askForGifts(this.tablesCollectionFamily);
              }, 1000);
            });
        }
      }
    }
  }

  ionViewWillLoad() {
    let usr: User = this.userProvider.getCurrentUser();
    this.canBillAndClose =
      usr.userType == Enums.userType.admin ||
      usr.userType == Enums.userType.cahseer;
  }

  ionViewDidEnter() {
    this.nav.viewDidEnter.subscribe((view) => {
      document.addEventListener("visibilitychange", (change) => {
        if (
          view.instance &&
          view.instance.constructor &&
          view.instance.constructor.name != "CategoriesPage" &&
          view.instance.constructor.name != "CategoryDetailPage" &&
          view.instance.constructor.name != "ItemDetailPage" &&
          view.instance.constructor.name != "ModalMenuMappingPage" &&
          view.instance.constructor.name != "MenuCreationPage" &&
          view.instance.constructor.name != "OrderPage" &&
          view.instance.constructor.name != "ModalOrderPage"
        ) {
          if (change) {
            if (document.visibilityState === "hidden") {
              this.setTimer();
            }
            if (document.visibilityState === "visible") {
              if (this.reloadTimer > 60 * 100) {
                location.reload();
              } else {
                this.reloadTimerFunc();
              }
            }
          }
        }
      });
    });
  }
  checkActiveGiftedProducts() {
    let now = this.generalProvider.getCalculatedTime().format("YYYY-MM-DD");
    if (
      this.store &&
      this.store.giftedProducts &&
      this.store.giftedProducts.length > 0
    ) {
      for (let gift of this.store.giftedProducts) {
        if (gift.active && gift.validUntil >= now) return gift;
      }
    }
    return null;
  }

  setTimer() {
    this.timerInterval = setInterval((x) => {
      this.reloadTimer += 1;
    }, 1000);
  }

  sortTables() {
    this.storeTables.sort((n1, n2) => {
      return (
        (n1.numberToShow ? n1.numberToShow : n1.numberId) -
        (n2.numberToShow ? n2.numberToShow : n2.numberId)
      );
    });
  }
  ionViewDidLeave() {
    clearInterval(this.timerInterval);
  }

  reloadTimerFunc() {
    this.reloadTimer = 0;
  }
  getActivity() {
    this.paymentProvider
      .getBillingInfo(this.store)
      .then((info) => {
        this.billingInfo = info;
      })
      .catch((error) => {
        this.logProvider.logErrors({
          error: JSON.stringify(error),
          function: "BillingInfo",
          module: "adminApp",
          page: "Resto Activity",
          userId: this.user.id,
        });
      });
  }

  convertToStoreTables() {
    let newArray = [];
    if (this.store.tables) {
      for (let table of this.store.tables) {
        newArray.push(table);
      }
    }
    this.storeTables = newArray;
    this.sortTables();
  }

  hide() {
    let x = document.getElementById("hidethis");
    if (x.style.display === "none") {
      x.style.display = "block";
    } else {
      x.style.display = "none";
    }
  }

  changeTable() {
    if (this.changeTableNum != this.selectedTable.numberId) {
      this.loading.present("Cambiando la mesa");
      Swal({
        type: "info",
        title: "Mover mesa",
        html:
          "¿Estás seguro de cambiar el número de mesa?" +
          '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsAccept" type="button" role="button"" class="customSwalBtnRed">' +
          "Aceptar" +
          "</button>" +
          '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsCancel" type="button" role="button"" class="customSwalBtnGreen">' +
          "Cancelar" +
          "</button>",
        showCancelButton: false,
        showConfirmButton: false,
      });
      let btn = document.getElementById("btnGiveOptionsAccept");
      btn.addEventListener("click", (e: Event) => {
        this.generalProvider.getServerIncremental().then((incremental) => {
          let date = moment(
            this.selectedMovement.openedAt,
            "DD-MM-YYYY HH:mm:ss"
          );
          let tables = this.storeProvider.getTables();
          this.tableMovementsProvider
            .changeTableTransaction(
              date,
              this.store,
              this.changeTableNum,
              this.selectedTable.numberId,
              this.selectedMovement.id,
              incremental
            )
            .then(
              (res) => {
                //success
                this.changeTableHappyOutcome(tables);
                this.loading.dismiss();
              },
              (err) => {
                Swal({
                  type: "error",
                  title: "Lo sentimos, no se pudo cambiar la mesa",
                  showConfirmButton: true,
                });
                this.loading.dismiss();
              }
            );
          Swal.close();
        });
      });
      let btn2 = document.getElementById("btnGiveOptionsCancel");
      btn2.addEventListener("click", (e: Event) => {
        Swal.close();
      });
    } else {
      Swal({
        type: "error",
        title: "La mesa de destino no puede ser la misma que la actual.",
        showConfirmButton: true,
      });
    }
  }

  errorReserved(loader) {
    Swal({
      type: "error",
      title:
        "Lo sentimos, el horario ya está reservado o es muy próximo a otra reserva",
      showConfirmButton: true,
    });
  }

  changeTableHappyOutcome(tables) {
    this.selectedMovement.tableNumberId = this.changeTableNum;
    this.freeTables = this.storeProvider.getFreeTables();
    this.selectedTable = tables[this.changeTableNum - 1];
    this.toast.present();
    this.changedTable = true;
  }

  sendWaiter() {
    this.selectedMovement.waiterNeeded = false;
    this.tableMovementsProvider.sendWaiter(this.selectedMovement);
    Swal({
      type: "info",
      title: "Mesa atendida",
      html:
        "Mozo enviado a mesa" +
        '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsAccept" type="button" role="button"" class="customSwalBtnRed">' +
        "Aceptar" +
        "</button>",
      showCancelButton: false,
      showConfirmButton: false,
    });
    let btn3 = document.getElementById('btnGiveOptionsAccept');
    btn3.addEventListener('click', (e: Event) => {
      Swal.close();
    });
  }

  validateCutlery(condition, input) {
    if (condition && !input) {
      throw "ingrese un valor";
    } else if (input) {
      input = Number(input);
    }
    if (isNaN(input) || (input && input < 0)) {
      throw "El valor debe ser un número mayor o igual a cero";
    }
  }

  openClose(open) {
    const loadCont = open ? 'Ocupando la mesa' : 'Liberando la mesa';
    this.loading.present(loadCont);

    let table = this.selectedTable;
    this.generalProvider.getServerIncremental().then(async (incremental) => {
      if (open) {
        this.tableMovementsProvider
          .transactionFreeTableByNumber(
            this.selectedTable.numberId,
            true,
            false
          )
          .then(
            (res) => {
              table.isBusy = false;
              this.selectedMovement = null;
              table.isBusy = true;
              this.listenToSubscription = true;
              this.loading.dismiss();
            },
            (err) => {
              this.listenToSubscription = true;
              this.loading.dismiss();
              Swal({
                type: "error",
                title: "No se pudo ocupar la mesa",
                html:
                  "" +
                  '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsAccept" type="button" role="button"" class="customSwalBtnRed">' +
                  "Aceptar" +
                  "</button>",
                showCancelButton: false,
                showConfirmButton: false,
              });
              let btn3 = document.getElementById("btnGiveOptionsAccept");
              btn3.addEventListener("click", (e: Event) => {
                Swal.close();
              });
            }
          );
      } else {
        let day = null;
        if (this.selectedMovement != null) {
          day = moment(
            this.selectedMovement.openedAt,
            "DD-MM-YYYY HH:mm"
          ).format("YYYY-MM-DD HH:mm");
        }
        this.loading.dismiss();
        let toast = this.toastCtrl.create({
          message: "¡Cambios guardados!",
          duration: 3000,
          position: "middle",
        });
        if (this.selectedMovement) {
          try {
            let data: any = {};
            if (this.store.moduleCashRegister) {
              let cashRegister =
                this.cashRegisterProvider.getCurrentCashRegister();
              if (cashRegister && this.store.currentCashRegister) {
                if (cashRegister.isClosing)
                  throw Error.ERROR_CASH_REGISTER_IS_CLOSING;
                data.cashRegisterId = cashRegister.id;
                data.userId = this.userProvider.getCurrentUser().id;
                data.globalRegisterRef = this.store.currentCashRegister.id;
              } else {
                throw Error.ERROR_NO_CASH_REGISTER_PAY;
              }
            }
            this.tableMovementsProvider.evaluateCulteryInFamily(
              this.selectedMovement,
              null
            );
            this.orderProvider.getFamilyOrders(this.selectedMovement);
            for (let to of this.selectedMovement.tableOpenings) {
              if (
                !this.selectedMovement.pending &&
                ((to.orders && to.orders.length > 0) ||
                  this.selectedMovement.hasActiveBookOrders) &&
                !to.paymentId
              ) {
                this.tableMovementsProvider.prepareForCashPayment(to);
                let pay = this.tableMovementsProvider.calculateTotalToPay(
                  to,
                  this.selectedMovement.hasActiveBookOrders
                );
                if (pay > 0) {
                  data.to = to;
                  await this.payWithCash(data);
                }
              }
            }
            this.tableMovementsProvider
              .transactionFreeTable(this.selectedMovement, false, false)
              .then((res) => {
                this.tableMovementsProvider
                  .closeTableOpeningTransaction(this.selectedMovement)
                  .then((res) => {
                    try {
                      this.tableMovementsProvider
                        .batchSendOrdersToServedFam(this.selectedMovement)
                        .then(() => {
                          toast.present();
                          table.isBusy = false;
                          this.selectedMovement = null;
                          this.listenToSubscription = true;
                        });
                    } catch (err) {
                      this.listenToSubscription = true;
                      this.tableMovementsProvider.rollBackcloseTableOpeningTransaction(
                        this.selectedMovement
                      );
                    }
                  });
              });
          } catch (err) {
            this.commonCodeProvider.showErrorMsg(err);
          }
        } else {
          this.tableMovementsProvider
            .transactionFreeTableByNumber(
              this.selectedTable.numberId,
              false,
              false
            )
            .then((res) => {
              toast.present();
              table.isBusy = false;
              this.listenToSubscription = true;
              this.selectedMovement = null;
            });
        }
      }
    });
  }

  async payTable() {
    await this.loading.present("Efectuando pago...");
    let data: any = {
      paymentData: this.selectedMovement.payments[0],
      adminOrderData: this.selectedMovement,
    };
    if (this.store.moduleCashRegister) {
      let cashRegister = this.cashRegisterProvider.getCurrentCashRegister();
      if (cashRegister && this.store.currentCashRegister) {
        if (cashRegister.isClosing) throw Error.ERROR_CASH_REGISTER_IS_CLOSING;
        data.cashRegisterId = cashRegister.id;
        data.userId = this.userProvider.getCurrentUser().id;
        data.globalRegisterRef = this.store.currentCashRegister.id;
      } else {
        throw Error.ERROR_NO_CASH_REGISTER_PAY;
      }
    }
    await this.adminPaymentProvider.transactionSetPaidStatus(data);
    this.loading.dismiss();
  }

  printTable() {
    this.commonCodeProvider.calculateAdminOrderTotal(this.selectedMovement);
    if (this.selectedMovement.total && this.selectedMovement.total > 0) {
      let modal = this.modalCtrl.create(
        ADMIN_PAGES.MODAL_ADMIN_ORDER_PAGE,
        { adminOrder: this.selectedMovement },
        { cssClass: "modal-align-center-larger" }
      );
      modal.onDidDismiss((res) => {
        this.checkIfMovement();
      });
      modal.present();
    } else {
      this.commonCodeProvider.showConfirmationSwal(
        MSG_NO_CONSUMPTION_WARNING,
        () => {
          this.loading.present("cerrando...");
          this.adminOrdersProvider
            .createOrCloseTableOrder(
              this.selectedTable.numberId,
              false,
              this.selectedMovement
            )
            .then((res) => {
              this.loading.dismiss();
            });
        }
      );
    }
  }
  closeTable() {
    let isPayingForAll = false;
    if (this.selectedTable.openedManually) {
      this.loading.present("cerrando mesa...");
      this.adminOrdersProvider
        .createOrCloseTableOrder(
          this.selectedTable.numberId,
          false,
          this.selectedMovement
        )
        .then((res) => {
          this.loading.dismiss();
        })
        .catch((err) => {
          this.loading.dismiss();
        });
    } else {
      let confirmationCashInProcess;
      let someonPayingForAll;
      this.selectedMovement.tableOpenings.forEach((to) => {
        if (to.confirmationCash) confirmationCashInProcess = true;
        if (to.payingForAll) someonPayingForAll = to.payingForAll;
      });
      if (confirmationCashInProcess) {
        this.commonCodeProvider.showErrorMsg(Error.ERROR_TABLE_IS_ON_PAY_FLOW);
        return;
      }
      if (someonPayingForAll && !someonPayingForAll.closed) {
        isPayingForAll = true;
        Swal({
          type: "warning",
          title: "¿Desea cerrar la mesa?",
          html:
            "El cliente que se encuentra en esta mesa está en proceso de pago, ¿Está seguro de que desea cerrar ésta mesa?." +
            '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsOk" type="button" role="button"" class="customSwalBtnRed roundedButton">' +
            "Aceptar" +
            "</button>" +
            '<button id="btnGiveOptionsCancel" type="button" role="button" class="customSwalBtnGreen roundedButton">' +
            "Cancelar" +
            "</button><br></div>",
          showCancelButton: false,
          showConfirmButton: false,
        });
        let btn = document.getElementById("btnGiveOptionsOk");
        btn.addEventListener("click", (e: Event) => {
          this.loading.present("actualizando datos...");
          this.tableMovementsProvider
            .removePayForAll(this.selectedMovement)
            .then((res) => {
              let tableFamily: any = res;
              tableFamily.id = this.selectedMovement.id;
              this.selectedMovement = tableFamily;
              Swal.close();
              this.pendingOrCloseSwal();
              this.loading.dismiss();
            });
        });
        let btn2 = document.getElementById("btnGiveOptionsCancel");
        btn2.addEventListener("click", (e: Event) => {
          Swal.close();
        });
      } else {
        this.pendingOrCloseSwal();
      }
    }
  }

  pendingOrCloseSwal() {
    Swal({
      type: "warning",
      title: "¿Desea cerrar la mesa?",
      html:
        "La mesa le aparecerá cerrada al usuario y no podrá abonar por la app si tiene pagos pendientes. Confirme si se efectuará el pago en efectivo o si la mesa fue abandonada, pudiendo luego aplicar la multa correspondiente." +
        '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsCancel" type="button" role="button"" class="customSwalBtnRed roundedButton">' +
        "Mesa abandonada" +
        "</button>" +
        '<button id="btnGiveOptionsOk" type="button" role="button" class="customSwalBtnGreen roundedButton">' +
        "Paga en efectivo" +
        "</button><br></div>",

      showCancelButton: false,
      showConfirmButton: false,
    });
    let btn = document.getElementById('btnGiveOptionsOk');
    btn.addEventListener('click', (e: Event) => {
      //CLOSE TABLE AND CLOSE TABLE OPENING
      this.openClose(false);
      this.srIntegrationProvider.closeTable(
        this.store,
        this.selectedMovement,
        true
      );
      Swal.close();
    });
    let btn2 = document.getElementById('btnGiveOptionsCancel');
    btn2.addEventListener('click', (e: Event) => {
      this.loading.present('Moviendo mesa a pendientes');
      this.sendToPending();
      this.srIntegrationProvider.closeTable(
        this.store,
        this.selectedMovement,
        true
      );
      Swal.close();
    });
  }

  async payWithCash(data: {
    to: TableOpening;
    cashRegisterId?: string;
    globalRegisterRef?: string;
    userId?: string;
  }) {
    const total = data.to.totalToPayWithPropina;
    let paymentId = await this.paymentProvider
      .payWithCash(
        data.to,
        total,
        PaymentOrderType.TABLE_OPENING,
        this.selectedMovement
      )
      .catch((e) => {
        const error = {
          error: JSON.stringify(e),
          userId: this.user.email,
          page: "CloseTableCheckoutPage",
          function: "payWithCash L101",
          module: "adminApp",
        };
        this.logProvider.addError(error);
        this.logProvider.logErrors(error);
        this.logProvider.sendErrorViaEmail(error);
      });
    this.srIntegrationProvider.checkSoftRestPayment(
      this.store,
      data.to,
      this.selectedMovement
    );
    this.tableMovementsProvider.updateFirebaseIdTableOpeningPayment({
      paymentId: paymentId,
      familyId: this.selectedMovement.id,
      toId: data.to.id,
      cashRegisterId: data.cashRegisterId,
      globalRegisterRef: data.globalRegisterRef,
      userId: data.userId,
    });
    let customer: any = await this.userProvider.getCustomerOnce(data.to.userId);
    data.to.storeLogoImage = this.store.logoImage;
    this.paymentProvider.add({
      user: customer,
      tableOpening: data.to,
      tableOpeningFamily: this.selectedMovement,
      paymentId: Number(paymentId),
    });
  }

  async sendToPending() {
    this.listenToSubscription = false;
    this.selectedMovement.pending = true;
    let flag = false;
    if (this.selectedMovement && this.selectedMovement.tableOpenings) {
      await this.orderProvider.getFamilyOrders(this.selectedMovement);
      for (let mov of this.selectedMovement.tableOpenings) {
        if (mov.orders) {
          for (let order of mov.orders) {
            if (order.status != Enums.orderStatus.Cancelado) {
              flag = true;
            }
          }
        }
      }
      if (flag) {
        this.tableMovementsProvider.evaluateCulteryInFamily(
          this.selectedMovement,
          null
        );
        this.tableMovementsProvider.calculateTotalToPayFamily(
          this.selectedMovement
        );
        this.tableMovementsProvider
          .flagTableAsPending(this.selectedMovement)
          .then((res) => {
            this.tableMovementsProvider
              .addPendingTable(this.selectedMovement)
              .then(
                (res) => {
                  this.tableMovementsProvider
                    .transactionFreeTable(this.selectedMovement, false, false)
                    .then((res) => {
                      this.tableMovementsProvider.batchSendOrdersToServedFam(
                        this.selectedMovement
                      );
                      this.userProvider.batchRemoveCurrentFamilyFromUsers(
                        this.selectedMovement
                      );
                      this.listenToSubscription = true;
                      this.loading.dismiss();
                    });
                },
                (err) => {
                  this.listenToSubscription = true;
                  this.loading.dismiss();
                }
              );
          });
      } else {
        this.loading.dismiss();
        this.openClose(false);
      }
    }
  }

  async manualOpen() {
    let order = this.adminOrdersProvider.createNewTableOrder(
      this.selectedTable,
      this.user,
      this.generalProvider.getCalculatedTime().format("YYYY-MM-DD HH:mm"),
      this.store
    );
    let selectedWaiter = null;
    if (this.store.automaticTableAssignment)
      selectedWaiter = await this.checkWaiterToAssign(order, this.store);
    let modal = this.modalCtrl.create(
      ADMIN_PAGES.MODAL_ADMINISTRATE_TABLE_PAGE,
      {
        tableFamily: order,
        createNew: true,
        manual: true,
        selectedWaiter: selectedWaiter,
      },
      { enableBackdropDismiss: false }
    );
    modal.onDidDismiss(async (res) => {
      await this.checkIfMovement();
      if (this.selectedMovement) this.openOrdersModal();
    });
    modal.present();
    return modal;
  }

  async checkWaiterToAssign(tableFamily, store) {
    let currentTime = this.generalProvider.getCalculatedTime();
    let openingDayOfWeek = currentTime.day();
    let currentTimeFormat = currentTime.format("HH:mm");
    let waiters: Array<User> = await this.userProvider.getWaitersOnce(store.id);
    if (waiters && waiters.length) {
      for (let waiter of waiters) {
        if (waiter.waiterShiftsDays && waiter.waiterShiftsDays.length) {
          for (let dayOfWeek of waiter.waiterShiftsDays) {
            if (dayOfWeek.day == openingDayOfWeek) {
              for (let shift of dayOfWeek.shifts) {
                if (
                  shift.tables &&
                  shift.tables.length &&
                  shift.timeStart <= currentTimeFormat &&
                  shift.timeEnd > currentTimeFormat
                ) {
                  for (let table of shift.tables) {
                    if (table.numberId == tableFamily.tableNumberId)
                      return waiter;
                  }
                }
              }
            }
          }
        }
      }
    }
    return null;
  }

  addOrder() {
    let modal = this.modalCtrl.create(
      ADMIN_PAGES.MODAL_MANUAL_TABLE_PAGE,
      { tableOrder: this.selectedMovement },
      { cssClass: "modal-align-left-larger" }
    );
    modal.present();
    return modal;
  }

  administrateTable(table, callBack?) {
    let modal = this.modalCtrl.create(
      ADMIN_PAGES.MODAL_ADMINISTRATE_TABLE_PAGE,
      { tableFamily: table, manual: this.selectedTable.openedManually },
      { enableBackdropDismiss: false }
    );
    modal.onDidDismiss((res) => {
      if (callBack) callBack();
    });
    modal.present();
    return modal;
  }

  takeTable() {
    this.selectedMovement.waiter = this.user;
    this.selectedMovement.waiter.waiterSelectedTable = true;
    this.tableMovementsProvider.addWaiter(
      this.selectedMovement,
      this.selectedMovement.waiter
    );
    this.commonCodeProvider.assignWaiter(
      this.store,
      this.selectedTable.numberId
    );
  }

  changeWaiter() {
    if (
      this.selectedWaiter &&
      (!this.selectedMovement.waiter ||
        (this.selectedMovement.waiter &&
          this.selectedMovement.waiter != this.selectedWaiter))
    ) {
      this.selectedMovement.waiter = this.selectedWaiter.waiter;
      this.tableMovementsProvider.addWaiter(
        this.selectedMovement,
        this.selectedMovement.waiter
      );
      this.commonCodeProvider.assignWaiter(
        this.store,
        this.selectedTable.numberId
      );
    }
  }

  assignTable() {
    if (this.selectedMovement.waiter) {
      this.commonCodeProvider.showConfirmationSwal(
        Error.WARNING_TABLE_ALREADY_HAS_WAITER,
        () => {
          this.selectRef.open();
        }
      );
    } else {
      this.selectRef.open();
    }
  }

  ionViewWillLeave() {
    this.events.unsubscribe("foundNewMovement");
    if (this.subscriptions) {
      for (let sub of this.subscriptions) sub.unsubscribe();
    }
  }

  selectTable(table) {
    this.notificationBadgesProvider.resetBadge("tableActivity");
    this.selectedTable = table;
    this.checkIfMovement();
  }

  async checkIfMovement() {
    if (!this.selectedTable) return;
    this.selectedMovement = null;
    this.searchingData = this.selectedTable.hasMovement ? true : false;
    if (this.selectedTable.hasMovement) {
      if (this.selectedTable.openedManually) {
        if (this.adminOrders && this.adminOrders.length > 0) {
          let mov = this.adminOrders.filter(
            (m) => m.tableNumberId == this.selectedTable.numberId && !m.closed
          );
          mov.sort(function (a, b) {
            if (a.openedAt < b.openedAt) {
              return 1;
            }
            if (a.openedAt > b.openedAt) {
              return -1;
            }
            return 0;
          });
          if (mov && mov[0] && !mov[0].closed) {
            this.selectedMovement = mov[0];
            this.searchingData = false;
          } else {
            this.searchingData = false;
          }
        } else {
          this.searchingData = false;
        }
      } else {
        if (
          this.tablesCollectionFamily &&
          this.tablesCollectionFamily.length > 0
        ) {
          let mov = this.tablesCollectionFamily.filter(
            (m) => m.tableNumberId == this.selectedTable.numberId && !m.closed
          );
          mov.sort(function (a, b) {
            if (a.openedAt < b.openedAt) {
              return 1;
            }
            if (a.openedAt > b.openedAt) {
              return -1;
            }
            return 0;
          });
          if (mov && mov[0] && !mov[0].closed) {
            this.selectedMovement = mov[0];
            await this.getFamilyOrders();
            this.searchingData = false;
            if (this.selectedTable && this.selectedTable.notification) {
              return this.generalProvider
                .getServerIncremental()
                .then((incremental) => {
                  this.storeProvider.updateTableNotification(
                    this.store,
                    this.selectedMovement.tableNumberId,
                    incremental
                  );
                  this.logProvider.addError({
                    newStore: this.store,
                    storeId: this.store.id,
                    userMail: this.userProvider.getCurrentUser().email,
                    timeStamp: new Date(),
                    page: "restoactivity 466",
                    time: this.generalProvider
                      .getCalculatedTime()
                      .format("YYYY-MM-DD HH:mm"),
                  });
                });
            }
            this.changeTableNum = this.selectedMovement.tableNumberId;
            var rightNow = this.generalProvider.getCalculatedTime();
            var endTime = rightNow;
            if (this.selectedMovement.closed) {
              endTime = moment(
                this.selectedMovement.closedAt,
                "DD-MM-YYYY HH:mm:ss"
              );
            }
            var startedAt = moment(
              this.selectedMovement.openedAt,
              "YYYY-MM-DD HH:mm:ss"
            );
            var differenceInHours = Math.floor(
              endTime.diff(startedAt, "minutes", true) / 60
            );
            var differenceInMinutes = (
              endTime.diff(startedAt, "minutes", true) % 60
            ).toFixed();
            if (Number(differenceInMinutes) < 10) {
              differenceInMinutes = "0" + differenceInMinutes;
            }
            this.timeInTable = differenceInHours + ":" + differenceInMinutes;
          } else {
            this.selectedMovement = null;
            if (this.selectedTable && this.selectedTable.notification) {
              return this.generalProvider
                .getServerIncremental()
                .then((incremental) => {
                  this.storeProvider.updateTableNotification(
                    this.store,
                    this.selectedTable.numberId,
                    incremental
                  );
                  this.logProvider.addError({
                    newStore: this.store,
                    storeId: this.store.id,
                    userMail: this.userProvider.getCurrentUser().email,
                    timeStamp: new Date(),
                    page: "restoactivity 493",
                    time: this.generalProvider
                      .getCalculatedTime()
                      .format("YYYY-MM-DD HH:mm"),
                  });
                });
            }
            this.searchingData = false;
          }
        } else {
          this.searchingData = false;
        }
      }
    }
  }

  async getFamilyOrders() {
    if (this.selectedMovement) {
      this.selectedOrderArray = this.orders.filter((o) => {
        return o.tableOpeningFamilyId == this.selectedMovement.id;
      });
      await this.orderProvider.getFamilyOrders(this.selectedMovement);
    }
  }

  async viewMovement() {
    if (
      this.selectedMovement &&
      this.selectedTable &&
      this.selectedTable.hasMovement
    ) {
      if (this.hasMissingData()) {
        let modal = this.administrateTable(this.selectedMovement, () => {
          this.openOrdersModal();
        });
      } else {
        this.openOrdersModal();
      }
    }
  }

  openOrdersModal() {
    let modal;
    if (this.selectedTable.openedManually) {
      modal = this.modalCtrl.create(
        ADMIN_PAGES.MODAL_MANUAL_TABLE_PAGE,
        { tableOrder: this.selectedMovement },
        { cssClass: "modal-align-left-larger" }
      );
    } else {
      modal = this.modalCtrl.create(
        ADMIN_PAGES.MODAL_RESTO_ACTIVITY_PAGE,
        { tableOpeningFamily: this.selectedMovement },
        { cssClass: "modal-align-left" }
      );
    }
    modal.onDidDismiss((data) => {
      if (data != null) {
        if (data.goToOrders == true) {
          this.nav.setRoot(OrderPage, { order: data.order });
        }
        if (data.createAddOrderModal) {
          let params: any = {};
          if (this.selectedTable.openedManually) {
            params.adminTableOrder = data.adminTableOrder;
            let modal = this.modalCtrl.create(ADMIN_PAGES.MODAL_ADD_ORDER_PAGE, params);
            modal.present();
          }
        }
      }
    });
    modal.present();
  }

  hasMissingData() {
    if (this.selectedMovement) {
      return (
        (!this.selectedTable.openedManually &&
          this.store.mandatoryCutlery &&
          this.store.cutlery &&
          this.selectedMovement.cutlery == undefined) ||
        (!this.selectedTable.openedManually &&
          this.store.mandatoryArtisticCutlery &&
          this.store.artisticCutleryFlag &&
          this.selectedMovement.artisticCutleryNumber == undefined) ||
        (this.store.mandatoryGuestQty &&
          !this.selectedMovement.guestQuantity) ||
        (this.store.mandatoryWaiter &&
          (this.selectedMovement.waiter == undefined ||
            this.selectedMovement.waiter == null))
      );
    }
    return false;
  }

  viewLog() {
    let modal = this.modalCtrl.create(ADMIN_PAGES.MODAL_LOG_PAGE, {
      activity: this.selectedMovement.activityLog,
    });
    modal.onDidDismiss((data) => {});
    modal.present();
  }

  changeResolution() {
    document.documentElement.style.setProperty(
      "--dividend",
      this.resValue + ""
    );
  }

  goToOrders(order) {
    this.nav.push(OrderPage, { order: order });
  }

  getWaiters() {
    if (this.storeTables) {
      this.storeTables.forEach((table) => {
        if (table && table.hasMovement && table.hasWaiter) {
          let mov = this.getTableMovementForTable(table.numberId);
          table.myTable =
            mov && mov.waiter && mov.waiter.email == this.user.email;
        }
      });
    }
  }

  getTableMovementForTable(numberId) {
    let movementRet;
    this.tablesCollectionFamily.forEach((movement) => {
      if (movement && movement.tableNumberId == numberId)
        movementRet = movement;
    });
    return movementRet;
  }

  initializeFeedback() {
    if (
      this.store &&
      this.store.storeFeedbacks &&
      this.store.storeFeedbacks.length > 0
    ) {
      this.store.storeFeedbacks.forEach((feedback) => {
        this.foodAverage += feedback.foodQuality;
        this.serviceAverage += feedback.serviceSpeed;
        this.priceAverage += feedback.price;
        this.hygieneAverage += feedback.storeHygiene;
      });
      this.foodAverage = Number(
        (this.foodAverage / this.store.storeFeedbacks.length).toFixed(2)
      );
      this.serviceAverage = Number(
        (this.serviceAverage / this.store.storeFeedbacks.length).toFixed(2)
      );
      this.priceAverage = Number(
        (this.priceAverage / this.store.storeFeedbacks.length).toFixed(2)
      );
      this.hygieneAverage = Number(
        (this.hygieneAverage / this.store.storeFeedbacks.length).toFixed(2)
      );
    }
  }

  printTest() {
    this.printProvider.printTest();
  }

  showReviews() {
    const modal = this.modalCtrl.create(ADMIN_PAGES.REVIEWS_MODAL_PAGE, {
      feedbacks: this.store.storeFeedbacks,
    });
    return modal.present();
  }
}
