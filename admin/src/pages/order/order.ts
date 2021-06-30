import { Component } from '@angular/core';
import {
  Events,
  IonicPage,
  LoadingController,
  ModalController,
  NavParams,
} from 'ionic-angular';
import moment from 'moment';
import { DragulaService, Group } from 'ng2-dragula';
import { Subscription } from 'rxjs';
import swal from 'sweetalert2';
import * as Enums from '../../app/enums';
import { Order } from '../../models/order';
import { Store } from '../../models/store';
import { TableOpeningFamily } from '../../models/tableOpeningFamily';
import { User } from '../../models/user';
import { GeneralProvider } from '../../providers/API/general/general';
import { BookingProvider } from '../../providers/booking/booking';
import { CommonCodeProvider } from '../../providers/common-code/common-code';
import {
  AUTO_ACCEPT_INTERVAL,
  BOOKING_ORDER_SERVE_LIMIT,
  TAKEAWAY_SERV_TIME,
  TAKE_AWAY_SOUND_TIME,
} from '../../providers/constants';
import * as msg from '../../providers/errors';
import { LoadingProvider } from '../../providers/loading/loading';
import { LogProvider } from '../../providers/log/log';
import { NotificationBadgesProvider } from '../../providers/notificationBadges/notificationBadges';
import { OrderProvider } from '../../providers/order/order';
import { PushNotificationProvider } from '../../providers/pushNotifications/pushNotifications';
import { SettingProvider } from '../../providers/setting/setting';
import { SoundsProvider } from '../../providers/sounds/sounds';
import { SRIntegrationProvider } from '../../providers/SRIntegration/SRIntegration';
import { StoreProvider } from '../../providers/store/store';
import { TableMovementsProvider } from '../../providers/tableMovements/tableMovements';
import { UserProvider } from '../../providers/user/user';
import { ModalOrderPage } from '../modal-order/modal-order';
import { PaymentProvider } from './../../providers/payment/payment';
const MINUTES_TO_CANCEL_TA_ORDER = 15;

@IonicPage()
@Component({
  selector: 'page-order',
  templateUrl: 'order.html',
})
export class OrderPage {
  tableOrders: Array<Order>;
  takeAwayOrders: Array<Order>;
  bookingOrders: Array<Order>;
  orderTAListPend: Array<Order>;
  orderTOListPrep: Array<Order>;
  orderBookListPrep: Array<Order>;
  orderTOListServ: Array<Order>;
  orderTOListCanc: Array<Order>;
  orderBookListServ: Array<Order>;
  orderBookListCanc: Array<Order>;
  orderTAListCanc: Array<Order>;
  orderTAListAcept: Array<Order>;
  orderTAListPron: Array<Order>;
  emptyTOPrep: boolean = true;
  emptyBookPrep: boolean = true;
  emptyTAAcept: boolean;
  emptyTAPron: boolean;
  emptyServTo: boolean;
  order: Order;
  orderType: string;
  orderStatus: Enums.orderStatus;
  closed: boolean;
  dragulaGroup: Group;
  cancelMotive: string;
  badgeTa: number = 0;
  badgeTo: number = 0;
  badgeBook: number = 0;
  tableSubscription: Subscription;
  takeAwaySubscription: Subscription;
  bookingSubscription: Subscription;
  subscription: Subscription;
  movementSubscription: Subscription;
  store: Store;
  typeOfRestaurant: Enums.typeOfRestaurant;
  col1Height: any;
  col2Height: any;
  col3Height: any;
  col4Height: any;
  interval: any;
  user: User;
  tableFamiliesWithWaiter: Array<TableOpeningFamily>;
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
    public loadingProvider: LoadingProvider
  ) {
    this.typeOfRestaurant = this.navParams.get('restoTypeFormat');

    this.store = this.storeProvider.getCurrent();
    this.orderTAListPend = new Array<Order>();
    this.orderTOListPrep = new Array<Order>();
    this.orderBookListPrep = new Array<Order>();
    this.orderTOListServ = new Array<Order>();
    this.orderTOListCanc = new Array<Order>();
    this.orderBookListServ = new Array<Order>();
    this.orderBookListCanc = new Array<Order>();
    this.orderTAListCanc = new Array<Order>();
    this.orderTAListAcept = new Array<Order>();
    this.orderTAListPron = new Array<Order>();

    this.order = this.navParams.get('order');
    this.typeOfRestaurant == Enums.typeOfRestaurant.onlyTa
      ? (this.orderType = Enums.orderType.TakeAway)
      : (this.orderType = Enums.orderType.Mesa);
    this.segmentChanged();
    this.user = this.userProvider.getCurrentUser();
    this.startSubjectSubscriptions();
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
        if (
          !this.autoAcceptOrders.find((oId) => {
            return oId == taOrder.id;
          })
        ) {
          this.autoAcceptOrders.push(taOrder.id);
          await this.paymentProvider
            .confirmPayment(taOrder.id, taOrder.userId)
            .then(async (res) => {
              await this.orderProvider.updateStatus(
                taOrder,
                Enums.orderStatus.Aceptado,
                inc,
                taOrder.userId,
                true
              );
              this.events.publish('statusFinished');
            })
            .catch(async (err) => {
              swal({
                title: msg.ERROR_CANT_PROCESS_PAYMENT,
                html: msg.ERROR_CANT_CONFIRM_CLIENT_PAYMENT + err.error.Message,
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
      }
      if (!this.statusUpdateInProgress) {
        this.generateSortedOrderListsTakeAway();
        this.segmentChanged();
      }
    }
  }

  segmentChanged() {
    if (!this.statusUpdateInProgress) {
      if (this.orderType == Enums.orderType.Mesa) {
        document.documentElement.style.setProperty(
          '--orderColumnWidth',
          33 + '%'
        );
      } else if (this.orderType == Enums.orderType.TakeAway) {
        document.documentElement.style.setProperty(
          '--orderColumnWidth',
          25 + '%'
        );
      }
      MediaElementAudioSourceNode;
      if (this.orderType == Enums.orderType.Reserva) {
        document.documentElement.style.setProperty(
          '--orderColumnWidth',
          33 + '%'
        );
      }
      this.emptyBookPrep = this.orderBookListPrep.length == 0;
      this.emptyTAAcept = this.orderTAListAcept.length == 0;
      this.emptyTAPron = this.orderTAListPron.length == 0;
      this.emptyTOPrep = this.orderTOListPrep.length == 0;
      this.emptyServTo = this.orderTOListServ.length == 0;
      this.events.publish('SegmentsChangedFinished');
    }
  }

  startSubjectSubscriptions() {
    if (this.user.userType == Enums.userType.waiter) {
      this.movementSubscription = this.tableOpeningProvider
        .getTableMovementsWithWaiter()
        .subscribe((movements) => {
          this.tableFamiliesWithWaiter = movements.filter((mov) => {
            return mov.waiter && mov.waiter.id == this.user.id;
          });
          if (!this.statusUpdateInProgress) {
            this.generateSortedOrderListsResto();
            this.segmentChanged();
          }
        });
    }
    this.takeAwaySubscription =
      this.orderProvider.takeAwayOrdersSubject.subscribe((res) => {
        this.takeAwayOrders = res;
        if (!this.statusUpdateInProgress) {
          this.generateSortedOrderListsTakeAway();
          this.addTimerToTa().then((res) => {
            this.segmentChanged();
          });
        }
      });
    this.bookingSubscription =
      this.orderProvider.bookingOrdersSubject.subscribe((res) => {
        this.bookingOrders = res;
        if (!this.statusUpdateInProgress) {
          this.generateSortedOrderListsBookings();
          this.segmentChanged();
        }
      });
    this.tableSubscription = this.orderProvider.tableOrdersSubject.subscribe(
      (res) => {
        this.tableOrders = res;
        this.tableOrders = this.tableOrders.filter((o) => {
          return !o.closed;
        });
        if (!this.statusUpdateInProgress) {
          this.generateSortedOrderListsResto();
          this.segmentChanged();
        }
      }
    );

    this.interval = setInterval(() => {
      if (this.orderTAListPend && this.orderTAListPend.length > 0) {
        this.soundProvider.playPendingTaSound();
      }
      if (!this.statusUpdateInProgress) {
        this.generateSortedOrderListsTakeAway();
      }
      this.addTimerToTa().then((res) => {
        this.segmentChanged();
      });
    }, TAKE_AWAY_SOUND_TIME);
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
    if (this.tableSubscription) this.tableSubscription.unsubscribe();
    if (this.takeAwaySubscription) this.takeAwaySubscription.unsubscribe();
    if (this.bookingSubscription) this.bookingSubscription.unsubscribe();
    if (this.subscription) this.subscription.unsubscribe();
    if (this.movementSubscription) this.movementSubscription.unsubscribe();
    this.events.unsubscribe('IntervalOneMinute');
  }

  init() {
    let noti = this.notificationBadgesProvider.getNotificationBadges();
    this.badgeBook = noti.orderBook;
    this.badgeTa = noti.orderTa;
    this.badgeTo = noti.orderTo;

    let loader = null;
    this.subscription = null;
    this.subscription = this.dragulaService.dropModel().subscribe((value) => {
      this.resetBadge();
      loader = this.loadingCtrl.create({
        content: 'Moviendo orden ...',
      });
      loader.present();
      this.generalProvider.getServerIncremental().then(async (inc) => {
        try {
          let id = value.item.id;
          let userId = value.item.userId;
          if (value.target.id != value.source.id) {
            if (value.target.id == 'PrepTo' || value.target.id == 'PrepBook') {
              this.orderProvider
                .updateStatus(
                  value.item,
                  Enums.orderStatus.Preparando,
                  inc,
                  userId,
                  true
                )
                .then((res) => {
                  this.finishSucces(loader);
                  this.events.publish('statusFinished');
                });
            }
            if (value.target.id == 'ServTo') {
              this.orderProvider
                .updateStatus(
                  value.item,
                  Enums.orderStatus.Servido,
                  inc,
                  userId,
                  true
                )
                .then((res) => {
                  this.finishSucces(loader);
                  this.events.publish('statusFinished');
                });
            }
            if (value.target.id == 'CancTo') {
              if (this.user.isSuperUser) await this.checkPassword();
              if (value.source.id == 'ServTo') {
                this.commonCodeProvider.cancelOrderSwal(
                  () => {
                    this.commonCodeProvider
                      .cancelSwalConfirmation()
                      .then((res) => {
                        if (!res.dismiss) {
                          this.orderProvider
                            .updateStatusCancel(
                              value.item,
                              Enums.orderStatus.Cancelado,
                              inc,
                              userId,
                              res.value,
                              Enums.cancelSource.restaurant
                            )
                            .then((res) => {
                              this.srIntegrationProvider.checkCancelSR(
                                this.store,
                                value.item
                              );
                              this.finishSucces(loader);
                              this.events.publish('statusFinished');
                            });
                        } else {
                          this.revertOnSource(value, inc, userId, loader);
                          this.events.publish('statusFinished');
                        }
                      });
                  },
                  () => {
                    this.revertOnSource(value, inc, userId, loader);
                    this.events.publish('statusFinished');
                  }
                );
              } else {
                this.commonCodeProvider.cancelSwalConfirmation().then((res) => {
                  if (!res.dismiss) {
                    this.orderProvider
                      .updateStatusCancel(
                        value.item,
                        Enums.orderStatus.Cancelado,
                        inc,
                        userId,
                        res.value,
                        Enums.cancelSource.restaurant
                      )
                      .then((res) => {
                        this.srIntegrationProvider.checkCancelSR(
                          this.store,
                          value.item
                        );
                        this.finishSucces(loader);
                        this.events.publish('statusFinished');
                      });
                  } else {
                    this.revertOnSource(value, inc, userId, loader);
                    this.events.publish('statusFinished');
                  }
                });
              }
              loader.dismiss();
            }
            if (
              value.target.id == 'CancBook' ||
              value.target.id == 'ServBook'
            ) {
              this.statusInProgress();
              this.bookingProvider
                .getBookingById(value.item.bookingId)
                .take(1)
                .subscribe(async (book) => {
                  try {
                    let booking: any = book;
                    let timenow = this.generalProvider
                      .getCalculatedTime()
                      .format('YYYY-MM-DD HH:mm:ss');
                    let a =
                      moment(booking.bookingDate, 'YYYY-MM-DD').format(
                        'YYYY-MM-DD'
                      ) +
                      ' ' +
                      moment(booking.bookingHour, 'HH:mm:ss').format(
                        'HH:mm:ss'
                      );
                    let ahour = moment(a, 'YYYY-MM-DD HH:mm:ss').format(
                      'YYYY-MM-DD HH:mm:ss'
                    );
                    let dif = moment(ahour).diff(timenow, 'minutes');
                    if (value.target.id == 'CancBook') {
                      if (
                        dif >
                        Number(
                          this.settingsProvider.getConstantBookingCancelLimit()
                        )
                      ) {
                        if (this.user.isSuperUser) await this.checkPassword();
                        this.commonCodeProvider
                          .cancelSwalConfirmation()
                          .then((cancel) => {
                            if (!cancel.dismiss) {
                              this.paymentProvider
                                .refundByOrder(value.item.id, this.store.id)
                                .then((res) => {
                                  this.orderProvider
                                    .updateStatusCancel(
                                      value.item,
                                      Enums.orderStatus.Cancelado,
                                      inc,
                                      userId,
                                      cancel.value,
                                      Enums.cancelSource.restaurant
                                    )
                                    .then((res) => {
                                      this.finishSucces(loader);
                                      this.events.publish('statusFinished');
                                    });
                                })
                                .catch((error) => {
                                  this.revertOnSource(
                                    value,
                                    inc,
                                    userId,
                                    loader
                                  );
                                  this.events.publish('statusFinished');
                                  swal(
                                    'Error',
                                    msg.ERROR_CANT_CANCEL_REFUND_ISSUES,
                                    'warning'
                                  );
                                });
                            } else {
                              this.revertOnSource(value, inc, userId, loader);
                              this.events.publish('statusFinished');
                            }
                          });
                      } else {
                        swal({
                          title: 'Error',
                          html:
                            msg.ERROR_CANT_CANCEL_BOOKING_UNTIL +
                            this.settingsProvider.getConstantBookingCancelLimit() +
                            msg.ERROR_CANT_SERVE_BOOKING_UNTIL2,
                          type: 'error',
                        });
                        this.revertOnSource(value, inc, userId, loader);
                        this.events.publish('statusFinished');
                      }
                    } else if (value.target.id == 'ServBook') {
                      if (dif <= BOOKING_ORDER_SERVE_LIMIT) {
                        this.orderProvider
                          .updateStatus(
                            value.item,
                            Enums.orderStatus.Servido,
                            inc,
                            userId,
                            true
                          )
                          .then((res) => {
                            this.finishSucces(loader);
                            this.events.publish('statusFinished');
                          });
                      } else {
                        swal({
                          title: 'Error',
                          html:
                            msg.ERROR_CANT_SERVE_BOOKING_UNTIL +
                            BOOKING_ORDER_SERVE_LIMIT +
                            msg.ERROR_CANT_SERVE_BOOKING_UNTIL2,
                          type: 'error',
                        });
                        this.revertOnSource(value, inc, userId, loader);
                        this.events.publish('statusFinished');
                      }
                    }
                  } catch (error) {
                    if (error != 'cancel') {
                      this.revertOnSource(value, inc, userId, loader);
                      return swal({
                        type: 'error',
                        title: error,
                        heightAuto: false,
                      });
                    }
                    this.revertOnSource(value, inc, userId, loader);
                  }
                });
            }
            if (value.target.id == 'Pron') {
              this.statusInProgress();
              this.generalProvider.getServerTime().then((time) => {
                let now = moment(time, 'YYYY-MM-DD HH:mm');
                let taTime = moment(value.item.orderDate, 'YYYY-MM-DD HH:mm');
                if (taTime.diff(now, 'minutes') <= TAKEAWAY_SERV_TIME) {
                  this.paymentProvider
                    .confirmPayment(value.item.id, userId)
                    .then((paymentId) => {
                      this.orderProvider
                        .updateStatus(
                          value.item,
                          Enums.orderStatus.Pronto,
                          inc,
                          userId,
                          true
                        )
                        .then((res) => {
                          this.finishSucces(loader);
                          this.events.publish('statusFinished');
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
                          value.item,
                          value.item.status,
                          inc,
                          userId,
                          false
                        )
                        .then((res) => {
                          this.finishSucces(loader);
                          this.events.publish('statusFinished');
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
                      value.item,
                      value.item.status,
                      inc,
                      userId,
                      false
                    )
                    .then((res) => {
                      this.finishSucces(loader);
                      this.events.publish('statusFinished');
                    });
                }
              });
            }
            if (value.target.id == 'Acept') {
              this.statusInProgress();
              this.paymentProvider
                .confirmPayment(value.item.id, userId)
                .then((token) => {
                  this.orderProvider
                    .updateStatus(
                      value.item,
                      Enums.orderStatus.Aceptado,
                      inc,
                      userId,
                      true
                    )
                    .then((res) => {
                      this.finishSucces(loader);
                      this.events.publish('statusFinished');
                    });
                })
                .catch((err) => {
                  swal({
                    title: msg.ERROR_CANT_PROCESS_PAYMENT,
                    html:
                      msg.ERROR_CANT_CONFIRM_CLIENT_PAYMENT + err.error.Message,
                    type: 'error',
                  });
                  this.orderProvider
                    .updateStatusCancel(
                      value.item,
                      Enums.orderStatus.Cancelado,
                      inc,
                      userId,
                      msg.ERROR_PAYMENT_DENIED,
                      Enums.cancelSource.paymentProvider
                    )
                    .then((res) => {
                      this.finishSucces(loader);
                      this.events.publish('statusFinished');
                    });
                });
            }
            if (value.target.id == 'CancTA') {
              if (this.user.isSuperUser) await this.checkPassword();
              this.commonCodeProvider
                .cancelSwalConfirmation()
                .then((motive) => {
                  this.statusInProgress();
                  if (!motive.dismiss) {
                    this.paymentProvider
                      .refundByOrder(value.item.id, this.store.id)
                      .then((res) => {
                        this.orderProvider
                          .updateStatusCancel(
                            value.item,
                            Enums.orderStatus.Cancelado,
                            inc,
                            userId,
                            motive.value,
                            Enums.cancelSource.restaurant
                          )
                          .then((res) => {
                            this.srIntegrationProvider.checkCancelSR(
                              this.store,
                              value.item
                            );
                            this.finishSucces(loader);
                            this.events.publish('statusFinished');
                          });
                      });
                  } else {
                    this.revertOnSource(value, inc, userId, loader);
                    this.events.publish('statusFinished');
                  }
                });
            }
          }
        } catch (error) {
          if (error != 'cancel') {
            this.revertOnSource(value, inc, value.item.userId, loader);
            return swal({
              type: 'error',
              title: error,
              heightAuto: false,
            });
          }
          this.revertOnSource(value, inc, value.item.userId, loader);
        }
      });
    });

    if (this.dragulaService) {
      this.dragulaService.destroy('dragAndDropLists');
      this.dragulaGroup = null;
    }
    if (!this.dragulaGroup) {
      this.dragulaGroup = this.dragulaService.createGroup('dragAndDropLists', {
        revertOnSpill: true,
        accepts: (el, target, source, sibling) => {
          // To avoid dragging from right to left container
          return (
            source.id != target.id &&
            el.id != 'dragTemplate2' &&
            el.id != 'dragTemplate3' &&
            el.id != 'dragTemplate4' &&
            source.id != 'CancTo' &&
            source.id != 'CancBook' &&
            source.id != 'CancTA' &&
            (source.id != 'ServTo' ||
              (source.id == 'ServTo' &&
                target.id == 'CancTo' &&
                !this.emptyServTo)) &&
            source.id != 'ServBook' &&
            !(source.id == 'Pron' && target.id == 'Acept') &&
            !(source.id == 'Pron' && target.id == 'CancTA') &&
            !(source.id == 'PrepTo' && this.emptyTOPrep) &&
            !(source.id == 'PrepBook' && this.emptyBookPrep) &&
            !(source.id == 'Pron' && this.emptyTAPron) &&
            !(source.id == 'Acept' && this.emptyTAAcept)
          );
        },
        // moves: (el, container, handle) =>{

        // }
      });
    }

    this.events.subscribe('orderTaUpdate', (res) => {
      this.badgeTa = res;
    });
    this.events.subscribe('orderToUpdate', (res) => {
      this.badgeTo = res;
    });
    this.events.subscribe('orderBookUpdate', (res) => {
      this.badgeBook = res;
    });
    this.events.subscribe('SegmentsChangedFinished', (res) => {
      setTimeout(() => {
        this.checkHeights();
      }, 0);
    });
    this.resetBadge();
  }

  statusInProgress() {
    this.statusUpdateInProgress = true;
    this.events.subscribe('statusFinished', () => {
      this.generateSortedOrderListsResto();
      this.generateSortedOrderListsTakeAway();
      this.generateSortedOrderListsBookings();
      clearInterval(this.interval);
      this.addTimerToTa();
      this.events.unsubscribe('statusFinished');
      this.segmentChanged();
    });
  }

  finishSucces(loader) {
    loader.dismiss();
    this.statusUpdateInProgress = false;
    this.segmentChanged();
  }

  revertOnSource(value, inc, userId, loader) {
    switch (value.source.id) {
      case 'PrepTo':
        this.orderProvider.updateStatus(
          value.item,
          Enums.orderStatus.Preparando,
          inc,
          userId,
          false
        );
        break;
      case 'PrepBook':
        this.orderProvider.updateStatus(
          value.item,
          Enums.orderStatus.Preparando,
          inc,
          userId,
          false
        );
        break;
      case 'Acept':
        this.orderProvider.updateStatus(
          value.item,
          Enums.orderStatus.Aceptado,
          inc,
          userId,
          false
        );
        break;
      case 'Pend':
        this.orderProvider.updateStatus(
          value.item,
          Enums.orderStatus.Pendiente,
          inc,
          userId,
          false
        );
        break;
    }
    loader.dismiss();
    this.statusUpdateInProgress = false;
    this.segmentChanged();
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
      case Enums.orderType.Mesa: {
        this.notificationBadgesProvider.resetBadge('orderTo');
        this.badgeTo = 0;
        break;
      }
      case Enums.orderType.TakeAway: {
        this.notificationBadgesProvider.resetBadge('orderTa');
        this.badgeTa = 0;
        break;
      }
      case Enums.orderType.Reserva: {
        this.notificationBadgesProvider.resetBadge('orderBook');
        this.badgeBook = 0;
        break;
      }
    }
  }

  ionViewDidEnter() {
    this.checkHeights();
  }

  checkHeights() {
    document.documentElement.style.setProperty('--height2', 0 + 'px');
    document.documentElement.style.setProperty('--height3', 0 + 'px');
    document.documentElement.style.setProperty('--height4', 0 + 'px');
    document.documentElement.style.setProperty('--height5', 0 + 'px');
    document.documentElement.style.setProperty('--height6', 0 + 'px');

    let element = document.getElementById('orderColumnNone');

    let element2 = document.getElementById('orderColumnNtwo');

    let element3 = document.getElementById('orderColumnNthree');

    let element4 = document.getElementById('orderColumnNfour');

    let orderHeader = document.getElementById('orderHeader');
    let stickyMenu = document.getElementById('stickyHeader');

    var screeHeight =
      window.innerHeight -
      Number(window.getComputedStyle(orderHeader).height.split('px')[0]) -
      Number(window.getComputedStyle(stickyMenu).height.split('px')[0]);

    if (element) {
      this.col1Height = 0;
      if (this.orderType == Enums.orderType.TakeAway) {
        this.col1Height = Number(
          window.getComputedStyle(element).height.split('px')[0]
        );
      }
      this.col2Height = Number(
        window.getComputedStyle(element2).height.split('px')[0]
      );
      this.col3Height = Number(
        window.getComputedStyle(element3).height.split('px')[0]
      );
      this.col4Height = Number(
        window.getComputedStyle(element4).height.split('px')[0]
      );
      let max = this.col1Height;
      if (this.col2Height > max) {
        max = this.col2Height;
      }
      if (this.col3Height > max) {
        max = this.col3Height;
      }
      if (this.col4Height > max) {
        max = this.col4Height;
      }
      if (max < screeHeight) {
        max = screeHeight;
      }
      let res: any = 0;
      if (max <= 25) {
        res = '100vh';
        document.documentElement.style.setProperty('--height2', res);
        document.documentElement.style.setProperty('--height3', res);
        document.documentElement.style.setProperty('--height4', res);
        document.documentElement.style.setProperty('--height5', res);
        document.documentElement.style.setProperty('--height6', res);
      } else {
        if (this.col2Height != max) {
          res = Number(max - this.col2Height) + 'px';
        }
        document.documentElement.style.setProperty('--height2', res);
        res = 0;
        if (this.col3Height != max) {
          res = Number(max - this.col3Height) + 'px';
        }
        document.documentElement.style.setProperty('--height3', res);
        document.documentElement.style.setProperty('--height4', res);
        res = 0;
        if (this.col4Height != max) {
          res = Number(max - this.col4Height) + 'px';
        }
        document.documentElement.style.setProperty('--height5', res);
        document.documentElement.style.setProperty('--height6', res);
      }
    }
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

      this.orderTAListAcept = this.takeAwayOrders.filter((order) => {
        return (
          order.status == Enums.orderStatus.Aceptado &&
          order.orderType == Enums.orderType.TakeAway
        );
      });
      this.orderByTakeAwayHour(this.orderTAListAcept);
      let now = this.generalProvider.getCalculatedTime();
      let auxList = this.takeAwayOrders.filter((order) => {
        return (
          order.status == Enums.orderStatus.Pronto &&
          order.orderType == Enums.orderType.TakeAway &&
          now.diff(moment(order.orderDate), 'minutes') < 30
        );
      });

      auxList.sort(function (a, b) {
        return now.diff(moment(a.orderDate), 'minutes') >
          now.diff(moment(b.orderDate), 'minutes')
          ? -1
          : 1;
      });
      auxList.sort(function (a, b) {
        return now.diff(moment(a.orderDate), 'minutes') <= 0 &&
          now.diff(moment(b.orderDate), 'minutes') > 0
          ? -1
          : 1;
      });
      this.orderTAListPron = auxList;
      this.orderTAListCanc = this.takeAwayOrders.filter((order) => {
        return (
          order.status == Enums.orderStatus.Cancelado &&
          order.orderType == Enums.orderType.TakeAway
        );
      });
      this.orderByTakeAwayHour(this.orderTAListCanc);
    } else {
      this.orderTAListPend = [];
      this.orderTAListAcept = [];
      this.orderTAListPron = [];
      this.orderTAListCanc = [];
    }
  }

  filterOrdersByWaiter() {
    let ordersWithWaiter = [];
    if (this.user.userType == Enums.userType.waiter && this.tableOrders) {
      if (this.tableFamiliesWithWaiter) {
        for (let mov of this.tableFamiliesWithWaiter) {
          let result = this.tableOrders.filter((o) => {
            return o.tableOpeningFamilyId == mov.id;
          });
          ordersWithWaiter = this.commonCodeProvider.concatArray(
            ordersWithWaiter,
            result
          );
        }
      }
      return ordersWithWaiter;
    }
    return this.tableOrders;
  }

  generateSortedOrderListsResto() {
    let listToFilter = this.filterOrdersByWaiter();
    if (listToFilter && listToFilter.length > 0) {
      this.orderTOListPrep = listToFilter.filter((order) => {
        return (
          order.status == Enums.orderStatus.Preparando &&
          order.orderType == Enums.orderType.Mesa
        );
      });
      this.orderTOListServ = listToFilter.filter((order) => {
        return (
          order.status == Enums.orderStatus.Servido &&
          order.orderType == Enums.orderType.Mesa
        );
      });
      this.orderTOListCanc = listToFilter.filter((order) => {
        return (
          order.status == Enums.orderStatus.Cancelado &&
          order.orderType == Enums.orderType.Mesa
        );
      });
    } else {
      this.orderTOListPrep = [];
      this.orderTOListServ = [];
      this.orderTOListCanc = [];
    }
  }

  generateSortedOrderListsBookings() {
    if (this.bookingOrders && this.bookingOrders.length > 0) {
      this.orderBookListPrep = this.bookingOrders.filter((order) => {
        return (
          order.status == Enums.orderStatus.Preparando &&
          order.orderType == Enums.orderType.Reserva
        );
      });
      this.orderBookListServ = this.bookingOrders.filter((order) => {
        return (
          order.status == Enums.orderStatus.Servido &&
          order.orderType == Enums.orderType.Reserva
        );
      });
      this.orderBookListCanc = this.bookingOrders.filter((order) => {
        return (
          order.status == Enums.orderStatus.Cancelado &&
          order.orderType == Enums.orderType.Reserva
        );
      });
    } else {
      this.orderBookListPrep = [];
      this.orderBookListServ = [];
      this.orderBookListCanc = [];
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

  addExtrasTotal(order: Order) {
    let total = 0;
    if (order.extras) {
      order.extras.forEach((extra) => {
        total += Number(extra.price);
      });
    }
    return total;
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
