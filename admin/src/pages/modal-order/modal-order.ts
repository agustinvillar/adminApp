import { Component } from '@angular/core';
import { AngularFirestore } from 'angularfire2/firestore';
import { Events, IonicPage, NavParams, ViewController } from 'ionic-angular';
import moment from 'moment';
import swal from 'sweetalert2';
import * as Enums from '../../app/enums';
import { Order } from '../../models/order';
import { Store } from '../../models/store';
import { TableOpening } from '../../models/tableOpening';
import { TakeAwayOpening } from '../../models/takeAwayOpening';
import { User } from '../../models/user';
import { GeneralProvider } from '../../providers/API/general/general';
import { BookingProvider } from '../../providers/booking/booking';
import { CommonCodeProvider } from '../../providers/common-code/common-code';
import {
  BOOKING_ORDER_SERVE_LIMIT,
  CANCEL_ERROR_TYPE,
  TAKEAWAY_SERV_TIME,
} from '../../providers/constants';
import * as msg from '../../providers/errors';
import { LoadingProvider } from '../../providers/loading/loading';
import { OrderProvider } from '../../providers/order/order';
import { PaymentProvider } from '../../providers/payment/payment';
import { PrintProvider } from '../../providers/print/print';
import { SettingProvider } from '../../providers/setting/setting';
import { SRIntegrationProvider } from '../../providers/SRIntegration/SRIntegration';
import { StoreProvider } from '../../providers/store/store';
import { TableMovementsProvider } from '../../providers/tableMovements/tableMovements';
import { UserProvider } from '../../providers/user/user';
import { ModalPage } from '../abstracts/modal';

@IonicPage()
@Component({
  selector: 'page-modal-order',
  templateUrl: 'modal-order.html',
})
export class ModalOrderPage extends ModalPage {
  order: Order;
  takeAwayOpening: Array<TakeAwayOpening>;
  tableOpening: Array<TableOpening>;
  closed: boolean;
  userUsername: string;
  store: Store;
  user: User;

  constructor(
    public viewCtrl: ViewController,
    public navParams: NavParams,
    public tableOpeningProvider: TableMovementsProvider,
    public afs: AngularFirestore,
    public events: Events,
    public orderProvider: OrderProvider,
    public generalProvider: GeneralProvider,
    public loadingProvider: LoadingProvider,
    public srIntegrationProvider: SRIntegrationProvider,
    public storeProvider: StoreProvider,
    public paymentProvider: PaymentProvider,
    public commonCodeProvider: CommonCodeProvider,
    public userProvider: UserProvider,
    public bookingProvider: BookingProvider,
    public settingsProvider: SettingProvider,
    public printProvider: PrintProvider
  ) {
    super(viewCtrl, events);
    this.order = navParams.get('order');
    this.userUsername = this.order.userName;
    this.store = storeProvider.getCurrent();
    this.user = this.userProvider.getCurrentUser();

    let subs = this.getCurrentTA(this.order.tableOpeningId).subscribe((res) => {
      subs.unsubscribe();
      this.takeAwayOpening = res;
    });
    let subs2 = this.getCurrentTableOpening(
      this.order.tableOpeningId
    ).subscribe((res) => {
      subs2.unsubscribe();
      this.tableOpening = res;
    });
    this.closed = false;
  }

  getCurrentTA(tableOpeningId) {
    return this.afs
      .collection<TakeAwayOpening>('takeAwayOpenings', (ref) =>
        ref.where('id', '==', tableOpeningId)
      )
      .valueChanges();
  }

  getCurrentTableOpening(tableOpeningId) {
    return this.afs
      .collection<TableOpening>('tableOpenings', (ref) =>
        ref.where('id', '==', tableOpeningId)
      )
      .valueChanges();
  }
  // dismiss modal
  dismiss() {
    this.viewCtrl.dismiss();
  }

  addExtrasTotal(order: Order) {
    let total = 0;
    if (order.extras) {
      order.extras.forEach((extra) => {
        total += Number(extra.price);
      });
    }
    return total;
  }

  async cancelOrder(order: Order, incre) {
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
                    .updateStatusCancel(
                      order,
                      Enums.orderStatus.Cancelado,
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
                            .updateStatusCancel(
                              order,
                              Enums.orderStatus.Cancelado,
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

  acceptOrder(order, inc) {
    this.paymentProvider
      .confirmPayment(order.id, order.userId)
      .then((token) => {
        this.orderProvider
          .updateStatus(
            order,
            Enums.orderStatus.Aceptado,
            inc,
            order.userId,
            true
          )
          .then((res) => {
            this.finishSucces();
          });
      })
      .catch(async (err) => {
        await this.orderProvider.updateStatusCancel(
          order,
          Enums.orderStatus.Cancelado,
          inc,
          order.userId,
          msg.ERROR_PAYMENT_DENIED,
          Enums.cancelSource.paymentProvider
        );
        this.finishFailure(
          msg.ERROR_CANT_PROCESS_PAYMENT,
          msg.ERROR_CANT_CONFIRM_CLIENT_PAYMENT + err.error.Message
        );
      });
  }

  finishOrder(order, inc) {
    this.generalProvider.getServerTime().then((time) => {
      let now = moment(time, 'YYYY-MM-DD HH:mm');
      let taTime = moment(order.orderDate, 'YYYY-MM-DD HH:mm');
      if (taTime.diff(now, 'minutes') <= TAKEAWAY_SERV_TIME) {
        this.paymentProvider
          .confirmPayment(order.id, order.userId)
          .then((paymentId) => {
            this.orderProvider
              .updateStatus(
                order,
                Enums.orderStatus.Pronto,
                inc,
                order.userId,
                true
              )
              .then((res) => {
                this.finishSucces();
                this.events.publish('statusFinished');
              });
          })
          .catch(async (err) => {
            await this.orderProvider.updateStatusCancel(
              order,
              Enums.orderStatus.Cancelado,
              inc,
              order.userId,
              msg.ERROR_PAYMENT_DENIED,
              Enums.cancelSource.paymentProvider
            );
            this.finishFailure(
              msg.ERROR_CANT_PROCESS_PAYMENT,
              msg.ERROR_CANT_CONFIRM_CLIENT_PAYMENT + err.error.Message
            );
          });
      } else {
        this.finishFailure(
          msg.ERROR_CANT_UPDATE_ORDER,
          msg.ERROR_CANT_SERVE_ORDER_TIME
        );
      }
    });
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
      this.printProvider
        .reprint(order.id)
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

  async changeOrderStatus(status, order) {
    this.loadingProvider.present('procesando orden...');
    let incremental = await this.generalProvider.getServerIncremental();
    switch (status) {
      case Enums.orderStatus.Cancelado:
        this.cancelOrder(order, incremental);
        break;
      case Enums.orderStatus.Aceptado:
        this.acceptOrder(order, incremental);
        break;
      case Enums.orderStatus.Pronto:
        this.finishOrder(order, incremental);
        break;
      case Enums.orderStatus.Servido:
        this.serveOrder(order, incremental);
        break;
    }
  }

  finishSucces() {
    this.loadingProvider.dismiss();
    swal({
      title: 'Estado de orden cambiado con éxito!',
      timer: 2000,
      type: 'success',
    });
    this.viewCtrl.dismiss();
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
}
