import { Component } from '@angular/core';
import { AngularFirestore } from 'angularfire2/firestore';
import {
  AlertController,
  Events,
  IonicPage,
  NavParams,
  ViewController
} from 'ionic-angular';
import * as moment from 'moment';
import swal from 'sweetalert2';
import * as msg from '../../providers/errors';
import * as Enums from '../../app/enums';
import { Bookings } from '../../models/bookings';
import { MoroseDebt } from '../../models/moroseDebt';
import { Store } from '../../models/store';
import { Table } from '../../models/table';
import { TableOpening } from '../../models/tableOpening';
import { TableOpeningFamily } from '../../models/tableOpeningFamily';
import { User } from '../../models/user';
import { GeneralProvider } from '../../providers/API/general/general';
import { BookingProvider } from '../../providers/booking/booking';
import { CommonCodeProvider } from '../../providers/common-code/common-code';
import { LoadingProvider } from '../../providers/loading/loading';
import { OrderProvider } from '../../providers/order/order';
import { PaymentProvider } from '../../providers/payment/payment';
import { PricesProvider } from '../../providers/prices/prices';
import { SettingProvider } from '../../providers/setting/setting';
import { SRIntegrationProvider } from '../../providers/SRIntegration/SRIntegration';
import { StoreProvider } from '../../providers/store/store';
import { TableMovementsProvider } from '../../providers/tableMovements/tableMovements';
import { UserProvider } from '../../providers/user/user';
import { ModalPage } from '../abstracts/modal';
import { PaymentOrderType } from './../../app/enums';
import { SUCCESS_CHANGE_ORDEN } from "../../providers/message";
import {
  BOOKING_ORDER_SERVE_LIMIT,
  CANCEL_ERROR_TYPE,
} from '../../providers/constants';
import { PrintEventProvider } from '../../providers/printEvent/printEvent';


@IonicPage()
@Component({
  selector: 'page-modalRestoActivity',
  templateUrl: 'modalRestoActivity.html',
})
export class ModalRestoActivityPage extends ModalPage {
  table: Table;
  tableOpeningFamily: any;
  timeInTable = '01:25';
  tablesCollectionFamily: Array<TableOpeningFamily>;
  selectedTable: number;
  tables: Array<Table>;
  store: Store;
  user: User;
  fromPending: boolean;
  debts: Array<MoroseDebt>;
  pending: any;
  totalToPay: number;
  totalToPayWithPropina: number;
  totalToPayWithSurcharge: number;
  totalToPayTF: number;
  totalPaidByClient: number;
  surcharge: number;
  booking: Bookings;
  personPayingForAll: TableOpening;
  isSuperUser: boolean;
  totalBilled: number;
  totalClient: number;
  public preparingOrder = Enums.orderStatus.Preparando;

  constructor(
    public viewCtrl: ViewController,
    public navParams: NavParams,
    public alertCtrl: AlertController,
    public storeProvider: StoreProvider,
    public userProvider: UserProvider,
    public settingsProvider: SettingProvider,
    public events: Events,
    public tableMovementsProvider: TableMovementsProvider,
    public paymentProvider: PaymentProvider,
    public commonCodeProvider: CommonCodeProvider,
    public afs: AngularFirestore,
    public orderProvider: OrderProvider,
    public loadingProvider: LoadingProvider,
    public generalProvider: GeneralProvider,
    public bookingProvider: BookingProvider,
    public srIntegrationProvider: SRIntegrationProvider,
    public printEventProvider: PrintEventProvider,
    public priceServ: PricesProvider
  ) {
    super(viewCtrl, events);
    this.surcharge = this.settingsProvider.getSurcharge();
    this.tableOpeningFamily = navParams.get('tableOpeningFamily');
    console.log(this.tableOpeningFamily.tableOpenings[0].orders);
    
    this.table = navParams.get('table');
    this.fromPending = navParams.get('fromPending');
    this.pending = navParams.get('pending');
  }

  async ionViewWillEnter() {
    this.loadingProvider.present('cargando...');
    this.isSuperUser = await this.userProvider.getCurrentUser().isSuperUser;
    if (this.fromPending) {
      this.tableOpeningFamily = this.pending.family;
      this.totalToPay = this.tableOpeningFamily.totalToPay;
    } else {
      if (!this.tableOpeningFamily.closed) {
        this.tableMovementsProvider.evaluateCulteryInFamily(
          this.tableOpeningFamily,
          null
        );
        this.tableMovementsProvider.calculateTotalToPayFamily(
          this.tableOpeningFamily
        );
        this.totalToPay = this.tableOpeningFamily.totalToPayWithPropina;
      } else {
        this.totalBilled = (this.tableOpeningFamily.totalToPayWithSurcharge ? this.tableOpeningFamily.totalToPayWithSurcharge : this.tableOpeningFamily.totalToPayWithPropina).toFixed(2);
        this.totalBilled -= this.tableOpeningFamily.propina;
        this.totalClient = (this.tableOpeningFamily.totalPaidByClient ? this.tableOpeningFamily.totalPaidByClient : this.tableOpeningFamily.totalToPay).toFixed(2);
        this.sortTableOpeningsIntoFamily();
        for (let tableOp of this.tableOpeningFamily.tableOpenings) {
          if (tableOp.paymentId) {
            let res = await this.paymentProvider
              .getPaymentItemsFirebase(tableOp.paymentId)
              .catch((err) => { console.error(err) });
            if (res && res.payment) {
              tableOp.refunded =res.payment.status == Enums.PaymentStatus.REFUNDED;
              tableOp.paymentText = res.payment.paymentType;
              if (
                res.payment.payMethod &&
                res.payment.payMethod != 'Sin tarjeta'
              )
                tableOp.paymentText += ' - ' + res.payment.payMethod;
            }
          }
        }
      }
      this.totalToPay = this.tableOpeningFamily.totalToPayWithPropina;
    }
    if (this.tableOpeningFamily.bookingId) {
      this.booking = this.bookingProvider.getBookingByIdMemory(
        this.tableOpeningFamily.bookingId
      );
    }
    this.selectedTable = this.tableOpeningFamily.tableNumberId;
    this.store = this.storeProvider.getCurrent();
    this.userProvider
      .getCurrent()
      .take(1)
      .subscribe((usu) => {
        this.user = usu;
      });
    await this.orderProvider.getOrdersByFamily(this.tableOpeningFamily);
    // Sets the Time in Table with how many hours passed since it opened
    var rightNow = this.generalProvider.getCalculatedTime();
    var endTime = rightNow;
    if (this.tableOpeningFamily.closed) {
      endTime = moment(this.tableOpeningFamily.closedAt, 'DD-MM-YYYY HH:mm:ss');
    }
    var startedAt = moment(
      this.tableOpeningFamily.openedAt,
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
    this.loadingProvider.dismiss();
  }

  sortOrders() {
    if (
      this.tableOpeningFamily &&
      this.tableOpeningFamily.tableOpenings &&
      this.tableOpeningFamily.tableOpenings.length > 0
    ) {
      this.tableOpeningFamily.tableOpenings.forEach((tableOpening) => {
        tableOpening.orders = tableOpening.orders.sort(function (a, b) {
          if (a.madeAt && b.madeAt) {
            if (a.madeAt < b.madeAt) {
              return -1;
            }
            if (a.madeAt > b.madeAt) {
              return 1;
            }
            return 0;
          } else {
            if (a.orderDate < b.orderDate) {
              return -1;
            }
            if (a.orderDate > b.orderDate) {
              return 1;
            }
            return 0;
          }
        });
      });
    }
  }

  // dismiss modal
  dismiss() {
    this.viewCtrl.dismiss();
  }

  sortTableOpeningsIntoFamily() {
    let newOrder = [];
    let lastIndependentPayIndex = 0;
    let lastPaidByOtherIndex = 1;
    this.personPayingForAll = this.tableOpeningFamily.tableOpenings.find(
      (t) => {
        return t.payingForAll;
      }
    );
    if (this.personPayingForAll) {
      for (let top of this.tableOpeningFamily.tableOpenings) {
        if (!top.paidByOther && !top.payingForAll) {
          newOrder.splice(lastIndependentPayIndex, 0, top);
          lastIndependentPayIndex++;
          lastPaidByOtherIndex++;
        } else if (top.paidByOther) {
          newOrder.splice(lastPaidByOtherIndex, 0, top);
          lastPaidByOtherIndex++;
        } else if (top.payingForAll) {
          newOrder.splice(lastPaidByOtherIndex, 0, top);
        }
      }
      this.tableOpeningFamily.tableOpenings = newOrder;
    }
  }

  sortOrdersIntoFamily(orders) {
    let newToOrder = [];
    let payingForAll;
    let paidBy = [];
    let others = [];
    for (let to of this.tableOpeningFamily.tableOpenings) {
      if (to.payingForAll) {
        payingForAll = to;
      } else if (to.paidByOther) {
        paidBy.push(to);
      } else {
        others.push(to);
      }
      to.orders = orders.filter((o) => {
        return o.tableOpeningId == to.id;
      });
    }
    if (payingForAll) {
      this.commonCodeProvider.concatArray(newToOrder, paidBy);
      newToOrder.push(payingForAll);
      this.commonCodeProvider.concatArray(newToOrder, others);
    } else {
      this.commonCodeProvider.concatArray(newToOrder, others);
    }
    this.tableOpeningFamily.tableOpenings = newToOrder;
  }

  confirmDebt() {
    swal({
      type: 'info',
      title: '¿Desea confirmar la mesa como morosa?',
      html:
        'Al confirmar morosidad se le generará una deuda al cliente.' +
        '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsCancel" type="button" role="button"" class="customSwalBtnRed">' +
        'Cancelar' +
        '</button>' +
        '<button id="btnGiveOptionsOk" type="button" role="button" class="customSwalBtnGreen" >' +
        'Confirmar' +
        '</button><br>',
      showCancelButton: false,
      showConfirmButton: false,
    });
    let btn = document.getElementById('btnGiveOptionsOk');
    btn.addEventListener('click', (e: Event) => {
      swal.close();
      this.debts = new Array<MoroseDebt>();
      let evaluate: boolean = false;
      let cash = [];
      if (this.tableOpeningFamily.tableOpenings.length > 0) {
        this.tableMovementsProvider.evaluateCulteryInFamily(
          this.tableOpeningFamily,
          null
        );
        for (let mov of this.tableOpeningFamily.tableOpenings) {
          evaluate = evaluate || mov.morose;
          if (mov.morose) {
            let morose = {
              tableFam: this.tableOpeningFamily.id,
              tableOp: mov,
              overCharge: this.settingsProvider.getConstantMorosePenalty(),
              totalToPay: this.calculateTotalToPay(mov),
            };
            this.debts.push(morose);
          } else if (
            !mov.paymentId &&
            (!mov.paymentId ||
              (mov.confirmationCash && !mov.cashPaymentConfirmed))
          ) {
            cash.push(mov);
          }
        }
      }
      if (evaluate) {
        this.tableOpeningFamily.pending = false;
        if (cash.length > 0) {
          this.payWithCashArray(cash).then(() => {
            this.tableMovementsProvider
              .resolvePending(this.pending.id)
              .then((res) => {
                for (let mor of this.debts) {
                  this.userProvider.setAsMorosoeAndSetDebt(
                    mor,
                    this.store.name
                  );
                }
              });
          });
        } else {
          this.tableMovementsProvider
            .resolvePending(this.pending.id)
            .then((res) => {
              for (let mor of this.debts) {
                this.userProvider.setAsMorosoeAndSetDebt(mor, this.store.name);
              }
            });
        }
        this.dismiss();
      } else {
        swal({
          title: 'Error',
          html: 'Debe marcar al menos un usuario de la mesa como moroso',
          type: 'error',
          showConfirmButton: true,
        });
      }
    });
    let btn2 = document.getElementById('btnGiveOptionsCancel');
    btn2.addEventListener('click', (e: Event) => {
      swal.close();
    });
  }

  deleteMovement() {
    swal({
      type: 'info',
      title: '¿Desea eliminar movimiento de esta mesa?',
      html:
        'Al confirmar se eliminará dicho movimiento y no se generará ninguna deuda al cliente ni tampoco un pago en efectivo.' +
        '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsCancel" type="button" role="button"" class="customSwalBtnRed">' +
        'Cancelar' +
        '</button>' +
        '<button id="btnGiveOptionsOk" type="button" role="button" class="customSwalBtnGreen" >' +
        'Confirmar' +
        '</button><br>',
      showCancelButton: false,
      showConfirmButton: false,
    });
    let btn1 = document.getElementById('btnGiveOptionsCancel');
    btn1.addEventListener('click', (e: Event) => {
      swal.close();
    });
    let btn2 = document.getElementById('btnGiveOptionsOk');
    btn2.addEventListener('click', async (e: Event) => {
      try {
        await this.checkPassword();
        this.loadingProvider.present('eliminando...');
        this.tableMovementsProvider.resolvePending(this.pending.id).then(() => {
          swal.close();
          this.viewCtrl.dismiss();
          this.loadingProvider.dismiss();
        });
      } catch (err) {
        if (err != CANCEL_ERROR_TYPE) {
          this.loadingProvider.dismiss();
          return swal({
            type: 'error',
            title: err,
            heightAuto: false,
          });
        }
        this.loadingProvider.dismiss();
      }
    });
  }

  calculateTotalToPay(mov: TableOpening) {
    let ret = 0;
    for (let order of mov.orders) {
      if (
        order.status == Enums.orderStatus.Preparando ||
        order.status == Enums.orderStatus.Servido ||
        ((order.status == Enums.orderStatus.Cancelado || order.status == Enums.orderStatus.Reembolsado) &&
          order.cancelSource == Enums.cancelSource.system)
      ) {
        for (let it of order.items) {
          ret += it.price;
        }
      }
    }
    return ret;
  }

  hasBookingOrders(tableOpening) {
    for (let ord of tableOpening.orders) {
      if (ord.isBooking) return true;
    }
    return false;
  }

  hasActualOrders(tableOpening) {
    for (let ord of tableOpening.orders) {
      if (!ord.isBooking) return true;
    }
    return false;
  }

  confirmOk() {
    swal({
      type: 'info',
      title: '¿Desea confirmar regularidad?',
      html:
        'Si confirma regularidad no se generará deuda y la mesa será marcada como regular.' +
        '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsCancel" type="button" role="button"" class="customSwalBtnRed">' +
        'Cancelar' +
        '</button>' +
        '<button id="btnGiveOptionsOk" type="button" role="button" class="customSwalBtnGreen" >' +
        'Confirmar' +
        '</button><br></div>',
      showCancelButton: false,
      showConfirmButton: false,
    });
    let btn = document.getElementById('btnGiveOptionsOk');
    btn.addEventListener('click', (e: Event) => {
      swal.close();
      this.tableOpeningFamily.pending = false;
      let cash = [];

      for (let to of this.tableOpeningFamily.tableOpenings) {
        if (
          !to.paymentId ||
          (to.confirmationCash && !to.cashPaymentConfirmed)
        ) {
          cash.push(to);
        }
      }
      if (cash.length > 0) {
        this.payWithCashArray(cash).then(() => {
          this.tableMovementsProvider.resolvePending(this.pending.id);
          this.dismiss();
        });
      } else {
        this.tableMovementsProvider.resolvePending(this.pending.id);
        this.dismiss();
      }
    });
    let btn2 = document.getElementById('btnGiveOptionsCancel');
    btn2.addEventListener('click', (e: Event) => {
      swal.close();
    });
  }

  payWithCash(to: TableOpening) {
    const total = to.totalToPayWithPropina;
    return this.paymentProvider
      .payWithCash(
        to,
        total,
        PaymentOrderType.TABLE_OPENING,
        this.tableOpeningFamily
      )
      .then(async (paymentId) => {
        const tableFamily =
          await this.tableMovementsProvider.transactionCloseTableOpeningCash(
            this.tableOpeningFamily,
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
          this.tableOpeningFamily.id,
          to.id
        );
        let customer = await this.userProvider.getCustomerOnce(to.userId);
        await this.paymentProvider.add({
          user: customer,
          tableOpening: to,
          tableOpeningFamily: this.tableOpeningFamily,
          paymentId: Number(paymentId),
        });
      });
  }

  payWithCashArray(toOpenings) {
    if (toOpenings.length == 0) {
      return;
    } else {
      this.tableMovementsProvider.evaluateCulteryInFamily(
        this.tableOpeningFamily,
        null
      );
      this.tableMovementsProvider.prepareForCashPayment(toOpenings[0]);
      let pay = this.tableMovementsProvider.calculateTotalToPay(
        toOpenings[0],
        this.tableOpeningFamily.hasActiveBookOrders
      );
      if (pay > 0) {
        return this.payWithCash(toOpenings[0]).then(() => {
          toOpenings = toOpenings.filter((a) => {
            return a.id != toOpenings[0].id;
          });
          this.payWithCashArray(toOpenings);
        });
      } else {
        toOpenings = toOpenings.filter((a) => {
          return a.id != toOpenings[0].id;
        });
        this.payWithCashArray(toOpenings);
      }
    }
  }

  goToOrders(tableOpn) {
    this.viewCtrl.dismiss({
      createAddOrderModal: true,
      tableOpening: tableOpn,
      tableOpeningFamilyRef: this.tableOpeningFamily.id,
    });
  }

  async checkPassword() {
    const res = await swal({
      title: 'Ingrese contraseña',
      input: 'password',
      showCancelButton: true,
      cancelButtonText: 'Cancelar',
      heightAuto: false,
    });
    if (!res.dismiss) {
      if (!res.value) throw 'Ingrese contraseña';
      return await this.settingsProvider.checkPassword(
        res.value,
        'discountCreation'
      );
    } else throw CANCEL_ERROR_TYPE;
  }

  async changeOrderStatus(status, order) {
    this.loadingProvider.present('Procesando orden...');
    let incremental = await this.generalProvider.getServerIncremental();
    switch (status) {
      case Enums.orderStatus.Cancelado:
        this.cancelOrder(order, incremental);
        break;

      case Enums.orderStatus.Servido:
        this.serveOrder(order, incremental);
        break;
    }
  }

  reprintOrder(order) {
    let canPrint: boolean = false;
    if (!this.store.sectors) {
      return swal({
        title: 'No hay sectores de impresión, imposible imprimir',
        type: 'error',
        timer: 2000,
      });
    } else {
      for (let i = 0; i < this.store.sectors.length; i++) {
        const sector = this.store.sectors[i];
        if (sector.allowPrinting) {
          canPrint = true;
          break;
        }
      }
    }
    if (canPrint) {
      this.loadingProvider.present('reimprimiendo...');
      this.printEventProvider
        .add(Enums.PrintEvents.REPRINT_ORDER, order.id, null)
        .then(() => {
          this.loadingProvider.dismiss();
          swal({
            title: 'Reimpresión exitosa!',
            type: 'success',
            timer: 2000,
          });
        })
        .catch((e) => {
          this.loadingProvider.dismiss();
          throw e;
        });
    } else {
      swal({
        title: 'No se han encontrado sectores de impresión activos',
        type: 'error',
        timer: 2000,
      });
    }
  }

  async cancelOrder(order, incre) {
    try {
      if (this.user.isSuperUser) await this.checkPassword();
      switch (order.orderType) {
        case Enums.orderType.TakeAway:
          this.commonCodeProvider.cancelSwalConfirmation().then((cancel) => {
            if (!cancel.dismiss) {
              this.paymentProvider
                .refundByOrder(order.id, order.storeId)
                .then((res) => {
                  this.orderProvider
                    .updateStatusRefunded(
                      order,
                      Enums.orderStatus.Reembolsado,
                      incre,
                      order.userId,
                      cancel.value,
                      Enums.cancelSource.restaurant
                    )
                    .then((res) => {
                      this.srIntegrationProvider.checkCancelSR(
                        this.store,
                        order
                      );
                      this.finishSucces();
                    });
                })
                .catch((error) => {
                  this.finishFailure(
                    'Error',
                    msg.ERROR_CANT_CANCEL_REFUND_ISSUES
                  );
                });
            } else {
              this.loadingProvider.dismiss();
            }
          });
          break;
        case Enums.orderType.Reserva:
          this.bookingProvider
            .getBookingById(order.bookingId)
            .take(1)
            .subscribe((book) => {
              let booking: any = book;
              let timenow = this.generalProvider
                .getCalculatedTime()
                .format('YYYY-MM-DD HH:mm:ss');
              let a =
                moment(booking.bookingDate, 'YYYY-MM-DD').format('YYYY-MM-DD') +
                ' ' +
                moment(booking.bookingHour, 'HH:mm:ss').format('HH:mm:ss');
              let ahour = moment(a, 'YYYY-MM-DD HH:mm:ss').format(
                'YYYY-MM-DD HH:mm:ss'
              );
              let dif = moment(ahour).diff(timenow, 'minutes');
              if (
                dif >
                Number(this.settingsProvider.getConstantBookingCancelLimit())
              ) {
                this.commonCodeProvider
                  .cancelSwalConfirmation()
                  .then((cancel) => {
                    if (!cancel.dismiss) {
                      this.paymentProvider
                        .refundByOrder(order.id, order.storeId)
                        .then((res) => {
                          this.orderProvider
                            .updateStatusRefunded(
                              order,
                              Enums.orderStatus.Reembolsado,
                              incre,
                              order.userId,
                              cancel.value,
                              Enums.cancelSource.restaurant
                            )
                            .then((res) => {
                              this.finishSucces();
                            });
                        })
                        .catch((error) => {
                          this.finishFailure(
                            'Error',
                            msg.ERROR_CANT_CANCEL_REFUND_ISSUES
                          );
                        });
                    } else {
                      this.loadingProvider.dismiss();
                    }
                  });
              } else {
                this.finishFailure(
                  msg.ERROR_CANT_CANCEL_BOOKING_UNTIL,
                  this.settingsProvider.getConstantBookingCancelLimit() +
                    msg.ERROR_CANT_SERVE_BOOKING_UNTIL2
                );
              }
            });
          break;
        case Enums.orderType.Mesa:
          this.commonCodeProvider.cancelOrderSwal(
            () => {
              this.commonCodeProvider.cancelSwalConfirmation().then((res) => {
                if (!res.dismiss) {
                  this.orderProvider
                    .updateStatusCancel(
                      order,
                      Enums.orderStatus.Cancelado,
                      incre,
                      order.userId,
                      res.value,
                      Enums.cancelSource.restaurant
                    )
                    .then((res) => {
                      this.srIntegrationProvider.checkCancelSR(
                        this.store,
                        order
                      );
                      this.finishSucces();
                    });
                } else {
                  this.loadingProvider.dismiss();
                }
              });
            },
            () => {
              this.loadingProvider.dismiss();
            }
          );
      }
    } catch (error) {
      if (error != CANCEL_ERROR_TYPE) {
        this.loadingProvider.dismiss();
        return swal({
          type: 'error',
          title: error,
          heightAuto: false,
        });
      }
      this.loadingProvider.dismiss();
    }
  }

  serveOrder(order, inc) {
    switch (order.orderType) {
      case Enums.orderType.Reserva:
        this.bookingProvider
          .getBookingById(order.bookingId)
          .take(1)
          .subscribe((book) => {
            let booking: any = book;
            let timenow = this.generalProvider
              .getCalculatedTime()
              .format('YYYY-MM-DD HH:mm:ss');
            let a =
              moment(booking.bookingDate, 'YYYY-MM-DD').format('YYYY-MM-DD') +
              ' ' +
              moment(booking.bookingHour, 'HH:mm:ss').format('HH:mm:ss');
            let ahour = moment(a, 'YYYY-MM-DD HH:mm:ss').format(
              'YYYY-MM-DD HH:mm:ss'
            );
            let dif = moment(ahour).diff(timenow, 'minutes');
            if (dif <= BOOKING_ORDER_SERVE_LIMIT) {
              this.orderProvider
                .updateStatus(
                  order,
                  Enums.orderStatus.Servido,
                  inc,
                  order.userId,
                  true
                )
                .then((res) => {
                  this.finishSucces();
                });
            } else {
              this.finishFailure(
                'Error',
                msg.ERROR_CANT_SERVE_BOOKING_UNTIL +
                  BOOKING_ORDER_SERVE_LIMIT +
                  msg.ERROR_CANT_SERVE_BOOKING_UNTIL2
              );
            }
          });
        break;
      case Enums.orderType.Mesa:
        this.orderProvider
          .updateStatus(
            order,
            Enums.orderStatus.Servido,
            inc,
            order.userId,
            true
          )
          .then((res) => {
            this.finishSucces();
          });
        break;
    }
  }

  finishSucces() {
    this.loadingProvider.dismiss();
    swal({
      title: SUCCESS_CHANGE_ORDEN,
      timer: 2000,
      type: 'success',
    });
  }

  finishFailure(title, html) {
    this.loadingProvider.dismiss();
    if (title) {
      swal({
        title: title,
        html: html,
        type: 'error',
      });
    }
  }

}
