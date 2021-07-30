import { PaymentProvider } from './../../providers/payment/payment';
import { Component } from '@angular/core';
import {
  ModalController,
  NavParams,
  Events,
  LoadingController,
  IonicPage,
} from 'ionic-angular';
import { ModalOrderPage } from '../modal-order/modal-order';
import { OrderProvider } from '../../providers/order/order';
import { Order } from '../../models/order';
import { DragulaService, Group } from 'ng2-dragula';
import { TableMovementsProvider } from '../../providers/tableMovements/tableMovements';
import { NotificationBadgesProvider } from '../../providers/notificationBadges/notificationBadges';
import * as Enums from '../../app/enums';
import { GeneralProvider } from '../../providers/API/general/general';
import swal from 'sweetalert2';
import { UserProvider } from '../../providers/user/user';
import { LogProvider } from '../../providers/log/log';
import { Subscription } from 'rxjs';
import { StoreProvider } from '../../providers/store/store';
import { Store } from '../../models/store';
import { CommonCodeProvider } from '../../providers/common-code/common-code';
import { BackgroundMode } from '@ionic-native/background-mode';
import moment from 'moment';
import { BookingProvider } from '../../providers/booking/booking';
import { SettingProvider } from '../../providers/setting/setting';
import { PushNotificationProvider } from '../../providers/pushNotifications/pushNotifications';
import {
  TAKEAWAY_SERV_TIME,
  AUTO_ACCEPT_INTERVAL,
} from '../../providers/constants';
import { SoundsProvider } from '../../providers/sounds/sounds';
import { SRIntegrationProvider } from '../../providers/SRIntegration/SRIntegration';
import { User } from '../../models/user';
import { TableOpeningFamily } from '../../models/tableOpeningFamily';
import { LoadingProvider } from '../../providers/loading/loading';
import { BluetoothSerial } from '@ionic-native/bluetooth-serial';
import * as msg from '../../providers/errors';
import { NativeAudio } from '@ionic-native/native-audio';
import { Media } from '@ionic-native/media';
import { TAKE_AWAY_LOOP } from '../../providers/soundsConstants';
const MINUTES_TO_CANCEL_TA_ORDER = 15;

@IonicPage()
@Component({
  selector: 'page-order',
  templateUrl: 'order.html',
})
export class OrderPage {
  takeAwayOrders: Array<Order>;
  orderTAListPend: Array<Order>;
  emptyTOPrep: boolean = true;
  intervalSound = null;
  order: Order;
  orderType: string;
  win: any;
  defaultTimeOut: number = 100;
  orderStatus: Enums.orderStatus;
  closed: boolean;
  cancelMotive: string;
  badgeTa: number = 0;
  takeAwaySubscription: Subscription;
  store: Store;
  interval: any;
  user: User;
  statusUpdateInProgress: boolean = false;
  autoAcceptOrders: string[] = [];

  constructor(
    public modalCtrl: ModalController,
    public navParams: NavParams,
    public generalProvider: GeneralProvider,
    public orderProvider: OrderProvider,
    private dragulaService: DragulaService,
    public tableOpeningProvider: TableMovementsProvider,
    public notificationBadgesProvider: NotificationBadgesProvider,
    public events: Events,
    public bookingProvider: BookingProvider,
    public userProvider: UserProvider,
    public commonCodeProvider: CommonCodeProvider,
    public storeProvider: StoreProvider,
    private paymentProvider: PaymentProvider,
    public loadingCtrl: LoadingController,
    public logProvider: LogProvider,
    public settingsProvider: SettingProvider,
    public pushNotificationProvider: PushNotificationProvider,
    public soundProvider: SoundsProvider,
    public srIntegrationProvider: SRIntegrationProvider,
    public loadingProvider: LoadingProvider,
    private bluetoothSerial: BluetoothSerial,
    private nativeAudio: NativeAudio,
    public media: Media,
    public backgroundMode: BackgroundMode
  ) {
    this.store = this.storeProvider.getCurrent();
    this.order = this.navParams.get('order');
    this.user = this.userProvider.getCurrentUser();
    this.startSubjectSubscriptions();
    this.win = window;
    this.closed = false;
    if (this.order) {
      this.viewOrder(this.order);
    }
    this.init();
  }

  ionViewDidLoad() {
    setInterval(() => {
      this.autoAcceptOrdersFunc();
    }, AUTO_ACCEPT_INTERVAL);
  }

  generateSortedOrderListsTakeAway() {
    if (this.takeAwayOrders && this.takeAwayOrders.length > 0) {
      this.orderTAListPend = this.takeAwayOrders.filter((order) => {
        return (
          order.status == Enums.orderStatus.Pendiente &&
          order.orderType == Enums.orderType.TakeAway
        );
      });
      this.orderByTakeAwayHour(this.orderTAListPend);
    }
  }

  orderByTakeAwayHour(list) {
    list.sort(function (a, b) {
      if (a.takeAwayHour < b.takeAwayHour) {
        return -1;
      }
      if (a.takeAwayHour > b.takeAwayHour) {
        return 1;
      }
      return 0;
    });
  }

  async autoAcceptOrdersFunc() {
    if (
      this.takeAwayOrders &&
      !this.user.isSuperUser &&
      this.store.autoTakeAway
    ) {
      let pendingOrders = this.takeAwayOrders.filter((to) => {
        return to.status == Enums.orderStatus.Pendiente;
      });
      for (let i = 0; i < pendingOrders.length; i++) {
        const taOrder = pendingOrders[i];
        let inc = await this.generalProvider.getServerIncremental();
        try {
          if (
            !this.autoAcceptOrders.find((oId) => {
              return oId == taOrder.id;
            })
          ) {
            this.autoAcceptOrders.push(taOrder.id);
            this.paymentProvider
              .confirmPayment(taOrder.id, taOrder.userId)
              .then(() => {
                this.orderProvider
                  .updateStatus(
                    taOrder,
                    Enums.orderStatus.Aceptado,
                    inc,
                    taOrder.userId,
                    true
                  )
                  .then(() => {
                    let repeat = 0;
                    this.paymentProvider
                      .getPaymentByTakeAwayId(taOrder.tableOpeningId)
                      .then((payment) => {
                        do {
                          repeat = repeat + 1;
                          this.listBluetoothDevices().then((devices) => {
                            this.connect(devices[0].address).then(async () => {
                              let items = ``;
                              let guestComment = ``;
                              let separador =
                                '{center}***************************';
                              let emptyLine = ``;
                              for (let i = 0; i < taOrder.items.length; i++) {
                                const item = taOrder.items[i];
                                items += `{w}${item.name}{/w} x ${item.quantity}{br}`;
                                if (item.options) {
                                  for (
                                    let n = 0;
                                    n < item.options.length;
                                    n++
                                  ) {
                                    const option = item.options[n];
                                    items += `{w}${option.name}{/w}{br}`;
                                  }
                                }
                              }
                              if (taOrder.guestComment) {
                                guestComment = `{left}{w}Comentario: ${taOrder.guestComment}{/w}`;
                              }
                              let title = `{center}{w}MENOO{/w}`;
                              let subTitle = `{center}{w}Nuevo TakeAway{/w}`;
                              let cliente = `{left}{w}Cliente:{br} ${taOrder.userName}{/w}`;
                              let horaRetiro = `{left}{w}Hora de retiro:{/w} {br} {w}${moment(
                                taOrder.orderDate
                              ).format('HH:mm')}{/w}`;
                              let numeroOrden = `{left}{w}Numero de Orden: {br} ${taOrder.orderNumber}{/w}`;
                              let metodoPago = ``;
                              if (payment)
                                metodoPago = `{left}{w}Metodo de Pago: ${payment.payMethod}{/w}`;
                              let pedidoPago = `{center}{w}Pedido YA PAGO{/w}`;
                              let datos =
                                title +
                                `{br}{br}` +
                                emptyLine +
                                `{br}{br}` +
                                subTitle +
                                `{br}{br}` +
                                emptyLine +
                                `{br}{br}` +
                                separador +
                                `{br}{br}` +
                                emptyLine +
                                `{br}{br}` +
                                cliente +
                                `{br}{br}` +
                                emptyLine +
                                `{br}{br}` +
                                horaRetiro +
                                `{br}{br}` +
                                emptyLine +
                                `{br}{br}` +
                                numeroOrden +
                                `{br}{br}` +
                                emptyLine +
                                `{br}{br}` +
                                items +
                                `{br}{br}` +
                                emptyLine +
                                `{br}{br}` +
                                metodoPago +
                                `{br}{br}` +
                                emptyLine +
                                `{br}{br}` +
                                separador +
                                `{br}{br}` +
                                emptyLine +
                                `{br}{br}` +
                                pedidoPago +
                                `{br}{br}` +
                                emptyLine;
                              this.printText(datos).then(() => {
                                this.feedPaper(13).then(() => {
                                  this.disconnect();
                                });
                              });
                            });
                          });
                        } while (repeat < 3);
                      });
                  });
                this.events.publish('statusFinished');
              })
              .catch(async (err) => {
                swal({
                  title: msg.ERROR_CANT_PROCESS_PAYMENT,
                  html:
                    msg.ERROR_CANT_CONFIRM_CLIENT_PAYMENT + err.error.Message,
                  type: 'error',
                });
                await this.orderProvider.updateStatusCancel(
                  taOrder,
                  Enums.orderStatus.Cancelado,
                  inc,
                  taOrder.userId,
                  msg.ERROR_PAYMENT_DENIED,
                  Enums.cancelSource.paymentProvider
                );
                this.events.publish('statusFinished');
              });
          }
        } catch (err) {
          console.log(err);
        }
      }
    }
  }

  startSubjectSubscriptions() {
    let printedOrders: string[] = [];
    this.takeAwaySubscription =
      this.orderProvider.takeAwayOrdersSubject.subscribe((res) => {
        if (!this.backgroundMode.isActive()) this.backgroundMode.enable();
        this.takeAwayOrders = res;
        let pendingTa = this.takeAwayOrders.filter((tO) => {
          return tO.status == Enums.orderStatus.Pendiente;
        });
        if (pendingTa.length > 0) {
          for (let i = 0; i < pendingTa.length; i++) {
            const pendT = pendingTa[i];
            if (
              !printedOrders.find((pO) => {
                return pO == pendT.id;
              })
            ) {
              printedOrders.push(pendT.id);
              this.listBluetoothDevices().then((devices) => {
                this.connect(devices[0].address).then(async () => {
                  let title = `{center}{w}MENOO{/w}`;
                  let subTitle = `{center}{w}Nueva orden{/w}`;
                  let subTitle2 = `{center}{w}recibida{/w}`;
                  let text = `{center}Recuerde aceptar o cancelar la`;
                  let text2 = `{center}misma antes de los 15 minutos`;
                  let separador = `{center}-------------------------`;
                  let datos =
                    title +
                    `{br}{br}` +
                    subTitle +
                    `{br}{br}` +
                    subTitle2 +
                    `{br}{br}` +
                    separador +
                    `{br}{br}` +
                    text +
                    `{br}{br}` +
                    text2 +
                    `{br}{br}` +
                    separador +
                    `{br}{br}`;
                  this.printText(datos).then(() => {
                    this.feedPaper(40);
                    this.disconnect();
                  });
                });
              });
            }
          }
          if (this.intervalSound == null || !this.intervalSound) {
            this.intervalSound = setInterval(() => {
              if (!this.backgroundMode.isActive()) this.backgroundMode.enable();
              this.playTASound();
            }, 1000 * 30);
          }
        } else {
          if (this.intervalSound != null) {
            clearInterval(this.intervalSound);
            this.intervalSound = null;
          }
        }
        this.takeAwayOrders = this.takeAwayOrders.sort((a, b) => {
          if (a.orderDate > b.orderDate) return -1;
          if (a.orderDate < b.orderDate) return 1;
          return 0;
        });
        if (!this.statusUpdateInProgress) {
          this.addTimerToTa();
        }
      });
  }

  playTASound() {
    this.nativeAudio.preloadComplex('taSound', TAKE_AWAY_LOOP, 1.0, 1, 0).then(
      (success) => {
        this.nativeAudio.play('taSound');
      },
      (error) => {
        this.nativeAudio.unload('taSound');
        this.playTASound();
      }
    );
  }

  addTimerToTa() {
    return new Promise<void>((resolve) => {
      if (this.orderTAListPend && this.orderTAListPend.length > 0) {
        let result;
        return this.generalProvider.getServerTime().then((time) => {
          let now = moment(time, 'YYYY-MM-DD HH:mm:ss');
          this.orderTAListPend.forEach((taOrder) => {
            result = this.commonCodeProvider.checkShift(
              this.store,
              moment(taOrder.madeAt)
            );
            if (!result.currentOpen) {
              if (result.open && result.open > now) {
                this.addTimerToCancel(taOrder, result.open);
              } else if (result.secondOpen && result.secondOpen > now) {
                this.addTimerToCancel(taOrder, result.secondOpen);
              }
            } else {
              this.addTimerToCancel(taOrder, taOrder.madeAt);
            }
          });
          resolve();
        });
      } else {
        clearInterval(this.interval);
        resolve();
      }
    });
  }

  addTimerToCancel(taOrder, time) {
    let orderAceptLimit = moment(
      moment(time)
        .add(MINUTES_TO_CANCEL_TA_ORDER, 'minutes')
        .format('YYYY-MM-DD HH:mm')
    );
    let diff = orderAceptLimit.diff(
      this.generalProvider.getCalculatedTime(),
      'minutes'
    );
    if (diff >= 0) {
      taOrder.timerToCancel = diff;
    }
  }

  ionViewDidLeave() {
    if (this.takeAwaySubscription) this.takeAwaySubscription.unsubscribe();
    this.events.unsubscribe('IntervalOneMinute');
  }

  init() {
    let noti = this.notificationBadgesProvider.getNotificationBadges();
    this.badgeTa = noti.orderTa;

    this.events.subscribe('orderTaUpdate', (res) => {
      this.badgeTa = res;
    });
    this.resetBadge();
  }

  deviceChangeOrderStatus(takeAway: Order) {
    let repeat = 0;
    this.loadingProvider.present('cargando...');
    this.generalProvider.getServerIncremental().then((inc) => {
      switch (takeAway.status) {
        case 'pendiente':
          this.paymentProvider
            .confirmPayment(takeAway.id, takeAway.userId)
            .then((token) => {
              this.orderProvider
                .updateStatus(
                  takeAway,
                  Enums.orderStatus.Aceptado,
                  inc,
                  takeAway.userId,
                  true
                )
                .then((res) => {
                  this.paymentProvider
                    .getPaymentByTakeAwayId(takeAway.tableOpeningId)
                    .then((payment) => {
                      this.listBluetoothDevices().then((devices) => {
                        this.connect(devices[0].address).then(async () => {
                          let items = ``;
                          let guestComment = ``;
                          let separador = '{center}***************************';
                          let emptyLine = ``;
                          for (let i = 0; i < takeAway.items.length; i++) {
                            const item = takeAway.items[i];
                            items += `{w}${item.name}{/w} x ${item.quantity}{br}`;
                            if (item.options) {
                              for (let n = 0; n < item.options.length; n++) {
                                const option = item.options[n];
                                items += `{w}${option.name}{/w}{br}`;
                              }
                            }
                          }
                          if (takeAway.guestComment) {
                            guestComment = `{left}{w}Comentario: ${takeAway.guestComment}{/w}`;
                          }
                          let title = `{center}{w}MENOO{/w}`;
                          let subTitle = `{center}{w}Nuevo TakeAway{/w}`;
                          let cliente = `{left}{w}Cliente:{br} ${takeAway.userName}{/w}`;
                          let horaRetiro = `{left}{w}Hora de retiro:{/w} {br} {w}${moment(
                            takeAway.orderDate
                          ).format('HH:mm')}{/w}`;
                          let numeroOrden = `{left}{w}Numero de Orden: {br} ${takeAway.orderNumber}{/w}`;
                          let metodoPago = ``;
                          if (payment)
                            metodoPago = `{left}{w}Metodo de Pago: ${payment.payMethod}{/w}`;
                          let pedidoPago = `{center}{w}YA PAGO{/w}`;
                          let datos =
                            title +
                            `{br}{br}` +
                            emptyLine +
                            `{br}{br}` +
                            subTitle +
                            `{br}{br}` +
                            emptyLine +
                            `{br}{br}` +
                            cliente +
                            `{br}{br}` +
                            emptyLine +
                            `{br}{br}` +
                            horaRetiro +
                            `{br}{br}` +
                            emptyLine +
                            `{br}{br}` +
                            numeroOrden +
                            `{br}{br}` +
                            emptyLine +
                            `{br}{br}` +
                            items +
                            `{br}{br}` +
                            emptyLine +
                            `{br}{br}` +
                            metodoPago +
                            `{br}{br}` +
                            emptyLine +
                            `{br}{br}` +
                            pedidoPago +
                            `{br}{br}` +
                            emptyLine +
                            `{br}{br}` +
                            separador +
                            `{br}{br}`;
                          let r = 0;
                          for (let i = 0; i < 2; i++) {
                            r = r + i;
                            this.printText(datos).then(() => {
                              repeat = repeat + 1;
                              this.feedPaper(20);
                            });
                          }
                          if (r == 2) this.disconnect();
                        });
                      });
                    });
                  this.loadingProvider.dismiss();
                  this.events.publish('statusFinished');
                });
            })
            .catch((err) => {
              swal({
                title: msg.ERROR_CANT_PROCESS_PAYMENT,
                html: msg.ERROR_CANT_CONFIRM_CLIENT_PAYMENT + err.error.Message,
                type: 'error',
              });
              this.orderProvider
                .updateStatusCancel(
                  takeAway,
                  Enums.orderStatus.Cancelado,
                  inc,
                  takeAway.userId,
                  msg.ERROR_PAYMENT_DENIED,
                  Enums.cancelSource.paymentProvider
                )
                .then((res) => {
                  this.events.publish('statusFinished');
                  this.loadingProvider.dismiss();
                });
            });
          break;
        case 'aceptado':
          this.generalProvider.getServerTime().then((time) => {
            let now = moment(time, 'YYYY-MM-DD HH:mm');
            let taTime = moment(takeAway.orderDate, 'YYYY-MM-DD HH:mm');
            if (taTime.diff(now, 'minutes') <= TAKEAWAY_SERV_TIME) {
              this.paymentProvider
                .confirmPayment(takeAway.id, takeAway.userId)
                .then((paymentId) => {
                  this.orderProvider
                    .updateStatus(
                      takeAway,
                      Enums.orderStatus.Pronto,
                      inc,
                      takeAway.userId,
                      true
                    )
                    .then((res) => {
                      this.events.publish('statusFinished');
                      this.loadingProvider.dismiss();
                    });
                })
                .catch(() => {
                  swal({
                    title: msg.ERROR_CANT_CONFIRM_ORDER,
                    html: msg.ERROR_CANT_CONFIRM_CLIENT_PAYMENT,
                    type: 'error',
                  });
                  this.orderProvider
                    .updateStatus(
                      takeAway,
                      takeAway.status,
                      inc,
                      takeAway.userId,
                      false
                    )
                    .then((res) => {
                      this.events.publish('statusFinished');
                      this.loadingProvider.dismiss();
                    });
                });
            } else {
              swal({
                title: msg.ERROR_CANT_UPDATE_ORDER,
                html: msg.ERROR_CANT_SERVE_ORDER_TIME,
                type: 'error',
              });
              this.orderProvider
                .updateStatus(
                  takeAway,
                  takeAway.status,
                  inc,
                  takeAway.userId,
                  false
                )
                .then((res) => {
                  this.events.publish('statusFinished');
                  this.loadingProvider.dismiss();
                });
            }
          });
          break;
      }
    });
  }

  deviceCancelOrder(takeAway: Order) {
    this.generalProvider.getServerIncremental().then((inc) => {
      this.commonCodeProvider.cancelSwalConfirmation().then((motive) => {
        this.statusInProgress();
        if (!motive.dismiss) {
          this.paymentProvider
            .refundByOrder(takeAway.id, this.store.id)
            .then((res) => {
              this.orderProvider
                .updateStatusCancel(
                  takeAway,
                  Enums.orderStatus.Cancelado,
                  inc,
                  takeAway.userId,
                  motive.value,
                  Enums.cancelSource.restaurant
                )
                .then((res) => {
                  this.srIntegrationProvider.checkCancelSR(
                    this.store,
                    takeAway
                  );
                  this.events.publish('statusFinished');
                });
            })
            .catch((error) => {
              swal('Error', msg.ERROR_CANT_CANCEL_REFUND_ISSUES, 'warning');
              this.events.publish('statusFinished');
            });
        } else {
          this.events.publish('statusFinished');
        }
      });
    });
  }

  statusInProgress() {
    this.statusUpdateInProgress = true;
    this.events.subscribe('statusFinished', () => {
      clearInterval(this.interval);
      this.addTimerToTa();
      this.events.unsubscribe('statusFinished');
    });
  }

  finishSucces(loader) {
    loader.dismiss();
    this.statusUpdateInProgress = false;
  }

  // show order modal
  viewOrder(order) {
    this.resetBadge();
    let modal = this.modalCtrl.create(
      ModalOrderPage,
      { order: order },
      { cssClass: 'modal-order' }
    );
    modal.present();
  }

  resetBadge() {
    switch (this.orderType) {
      case Enums.orderType.TakeAway: {
        this.notificationBadgesProvider.resetBadge('orderTa');
        this.badgeTa = 0;
        break;
      }
    }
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

  listBluetoothDevices() {
    return new Promise<any>((resolve, reject) => {
      this.win.DatecsPrinter.listBluetoothDevices(
        (success) => resolve(success),
        (error) => reject(error)
      );
    });
  }

  connect(deviceAddress: string): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      setTimeout(
        () =>
          this.win.DatecsPrinter.connect(
            deviceAddress,
            (success) => resolve(success),
            (error) => reject(error)
          ),
        this.defaultTimeOut
      );
    });
  }

  disconnect(): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      this.win.DatecsPrinter.disconnect(
        (success) => resolve(success),
        (error) => reject(error)
      );
    });
  }

  feedPaper(lines: Number): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      this.win.DatecsPrinter.feedPaper(
        lines,
        (success) => resolve(success),
        (error) => reject(error)
      );
    });
  }

  printText(text: string, charset: string = 'ISO-8859-1'): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      this.win.DatecsPrinter.printText(
        text,
        charset,
        (success) => resolve(success),
        (error) => reject(error)
      );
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
    } else throw 'cancel';
  }
}
