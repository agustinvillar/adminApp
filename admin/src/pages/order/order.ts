import { ErrorLog } from './../../models/errorlog';
import { PaymentProvider } from './../../providers/payment/payment';
import { Component } from '@angular/core';
import { ModalController, NavParams, Events, MenuController, LoadingController } from 'ionic-angular';
import { ModalOrderPage } from "../modal-order/modal-order";
import { OrderProvider } from "../../providers/order/order";
import { Order } from "../../models/order";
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
import moment from 'moment';
import { BookingProvider } from '../../providers/booking/booking';
import { SettingProvider } from '../../providers/setting/setting';
import { PushNotificationProvider } from '../../providers/pushNotifications/pushNotifications';
import { TAKEAWAY_CANCEL_GRACE, TAKEAWAY_SERV_TIME } from '../../providers/constants';



@Component({
  selector: 'page-order',
  templateUrl: 'order.html',

})
export class OrderPage {
  orders: Array<Order>;
  filteredOrderListPend: Array<Order>;
  filteredOrderListPrep: Array<Order>;
  filteredOrderListServ: Array<Order>;
  filteredOrderListCanc: Array<Order>;
  filteredOrderListCancTA: Array<Order>;
  filteredOrderListAcept: Array<Order>;
  filteredOrderListPron: Array<Order>;
  emptyPrep: boolean;
  emptyServe: boolean;
  emptyCanc: boolean;
  emptyCancTA: boolean;
  emptyAcept: boolean;
  emptyPron: boolean;
  taChange: boolean;
  order: Order;
  orderType: string;
  orderStatus: Enums.orderStatus;
  closed: boolean;
  dragulaGroup: Group;
  cancelMotive: string;
  badgeTa: number = 0;
  badgeTo: number = 0;
  badgeBook: number = 0;
  allBadges: any;
  pinMenu: boolean;
  subscription: Subscription;
  store: Store;
  typeOfRestaurant: Enums.typeOfRestaurant;
  col1Height: any;
  col2Height: any;
  col3Height: any;
  col4Height: any;

  constructor(public modalCtrl: ModalController, public navParams: NavParams,
    public orderProvider: OrderProvider, private dragulaService: DragulaService, public tableOpeningProvider: TableMovementsProvider,
    public notificationBadgesProvider: NotificationBadgesProvider, public events: Events,
    public generalProvider: GeneralProvider,
    public menu: MenuController, public userProvider: UserProvider,
    private paymentProvider: PaymentProvider, public loadingCtrl: LoadingController, public logProvider: LogProvider, public storeProvider: StoreProvider,
    public bookingProvider: BookingProvider, public settingsProvider: SettingProvider, public commonProvider: CommonCodeProvider,
    public pushNotificationProvider: PushNotificationProvider) {
    this.typeOfRestaurant = this.navParams.get('restoTypeFormat');
    this.events.subscribe('badges', (allbadges) => {
      this.allBadges = allbadges;
    });
    this.pinMenu = this.userProvider.getPinUnPin();
    this.events.subscribe("pinUnPin", value => {
      this.pinMenu = value;
    });

    this.store = this.storeProvider.getCurrent();
    this.filteredOrderListPend = new Array<Order>();
    this.filteredOrderListPron = new Array<Order>();
    this.filteredOrderListPrep = new Array<Order>();
    this.filteredOrderListServ = new Array<Order>();
    this.filteredOrderListCanc = new Array<Order>();
    this.filteredOrderListAcept = new Array<Order>();
    this.filteredOrderListCancTA = new Array<Order>();
    this.emptyPrep = this.filteredOrderListPrep.length == 0;
    this.emptyServe = this.filteredOrderListServ.length == 0;
    this.emptyCanc = this.filteredOrderListCanc.length == 0;
    this.emptyPron = this.filteredOrderListPron.length == 0;
    this.emptyAcept = this.filteredOrderListAcept.length == 0;
    this.emptyCancTA = this.filteredOrderListCancTA.length == 0;
    this.order = this.navParams.get('order');
    this.typeOfRestaurant == Enums.typeOfRestaurant.onlyTa?this.orderType = Enums.orderType.TakeAway:this.orderType = Enums.orderType.Mesa;
    this.orderProvider.ordersSubject.subscribe(res => {
      this.orders = res;
      this.orders = this.orders.filter(o=>{
        return !o.closed;
      });
      if (this.orders) {
        this.segmentChanged();
      }
    });
    this.closed = false;
    if (this.order) {
      this.viewOrder(this.order);
    }
    this.init();
  }

  prepareFormat() {
    switch (this.typeOfRestaurant) {
      case Enums.typeOfRestaurant.onlyTa:
        this.taChange = true;
        this.generateSortedOrderListsTakeAway();
        this.orderType = Enums.orderType.TakeAway;
        this.segmentChanged();
        break;
      default:
        this.generateSortedOrderListsResto();
        this.taChange = false;
        this.orderType = Enums.orderType.Mesa;
        this.segmentChanged();
        break;
    }
  }

  ionViewWillLeave() {
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
    this.subscription = null;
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
        content: 'Moviendo órden ...',
      });
      loader.present();
      this.generalProvider.getServerIncremental().then(inc => {
        let id = value.item.id;
        let userId = value.item.userId;
        this.emptyPrep = false;
        this.filteredOrderListPrep.length;
        if (value.target.id != value.source.id) {
          if (value.target.id == "Prep") {
            this.orderProvider.updateStatus(value.item, Enums.orderStatus.Preparando, inc, userId);
            this.emptyPrep = false;
          }
          if (value.target.id == "Serv") {
              this.orderProvider.updateStatus(value.item, Enums.orderStatus.Servido, inc, userId);
              this.emptyServe = false;
              this.emptyPrep = value.source.children.length == 0;
          }
          if (value.target.id == "Canc") {
            if (value.item.orderType == Enums.orderType.Reserva) {
              this.bookingProvider.getBookingById(value.item.bookingId).take(1).subscribe(book => {
                let booking: any = book
                let timenow = moment(moment.now()).format('YYYY-MM-DD HH:mm:ss');
                let a = moment(booking.bookingDate, 'YYYY-MM-DD').format('YYYY-MM-DD') + ' ' + moment(booking.bookingHour, 'HH:mm:ss').format('HH:mm:ss');
                let ahour = moment(a, 'YYYY-MM-DD HH:mm:ss').format('YYYY-MM-DD HH:mm:ss')
                let dif = moment(ahour).diff(timenow, 'minutes');
                if (dif > Number(this.settingsProvider.getConstantBookingCancelLimit())) {
                  this.cancelTableBookOrderRefactor(value, inc, userId).then(cancel => {
                    if (!cancel.dismiss) {
                      this.paymentProvider.refundByOrder(value.item.id).then(res => {
                        this.orderProvider.updateStatusCancel(value.item, Enums.orderStatus.Cancelado, inc, userId, cancel.value, Enums.cancelSource.restaurant);
                        this.emptyCanc = false;
                        this.emptyPrep = value.source.children.length == 0;
                        loader.dismiss();
                      }).catch(error => {
                        this.revertOnSource(value, inc, userId);
                        loader.dismiss();
                        swal('Error', 'No se puede cancelar, hubo un problema al procesar la devolución', 'warning');
                      });
                    }
                  });
                }
                else {
                  swal({
                    title: 'Error',
                    html: 'Solo se puede cancelar la órden de una reserva hasta ' + this.settingsProvider.getConstantBookingCancelLimit() + ' minutos antes de la misma',
                    type: 'error'
                  });
                  this.revertOnSource(value, inc, userId);
                  loader.dismiss();
                }
              });
            }
            else if(value.item.orderType == Enums.orderType.Mesa){
                this.generalProvider.getServerTime().then(time=>{
                let timeNow = moment(time, 'YYYY-MM-DD HH:mm');
                let orderTime = moment(value.item.orderDate,'YYYY-MM-DD HH:mm');
                if(timeNow.diff(orderTime, 'minutes') > 10){
                  loader.dismiss();
                  swal({
                    title: 'Error',
                    html: 'No se puede cancelar una órden de mesa luego de 10 minutos',
                    type: 'error'
                  });
                }
                else{
                  this.cancelTableBookOrderRefactor(value, inc, userId).then(res => {
                    if (!res.dismiss) {
                      this.orderProvider.updateStatusCancel(value.item, Enums.orderStatus.Cancelado, inc, userId, res.value, Enums.cancelSource.restaurant);
                      this.emptyCanc = false;
                      this.emptyPrep = value.source.children.length == 0;
                    }
                  });
                  loader.dismiss();
                }
              })
            } else {
              this.cancelTableBookOrderRefactor(value, inc, userId).then(res => {
                if (!res.dismiss) {
                  this.orderProvider.updateStatusCancel(value.item, Enums.orderStatus.Cancelado, inc, userId, res.value, Enums.cancelSource.restaurant);
                  this.emptyCanc = false;
                  this.emptyPrep = value.source.children.length == 0;
                }
              });
              loader.dismiss();
            }
          }
          if (value.target.id == "Pron") {
            this.generalProvider.getServerTime().then(time =>{
              let now = moment(time, 'YYYY-MM-DD HH:mm');
              let taTime = moment(value.item.orderDate, 'YYYY-MM-DD HH:mm')
              if(taTime.diff(now, 'minutes') <= TAKEAWAY_SERV_TIME){
                value.item.status = value.item.status;
                this.emptyPron = false;
                this.emptyPrep = value.source.children.length == 0;
              }
              else{
                this.orderProvider.updateStatus(value.item, value.item.status, inc, userId);
                this.emptyPron = false;
                this.emptyPrep = value.source.children.length == 0;
                swal({
                  title: 'Error al actualizar órden',
                  html: 'Para poder pasar la órden a servido, se debe estar a 15 minutos o menos de la hora de retiro',
                  type: 'error'
                })
              }
            })
          }
          if (value.target.id == "Acept") {
            this.orderProvider.updateStatus(value.item, Enums.orderStatus.Aceptado, inc, userId);
            this.emptyAcept = false;
            this.emptyPrep = value.source.children.length == 0;
          }
          if (value.target.id == "CancTA") {
            let today = moment(moment.now());
            let todayday = this.commonProvider.getYesterday(today.day());
            let now = moment(moment(), 'YYYY-MM-DD HH:mm');
            let startMoment;
            let orderDate = moment(value.item.madeAt, 'YYYY-MM-DD HH:mm');
            if (this.store.daysSchedule[todayday].open24Hours) {
              startMoment = now;
            } else {
              let shift = this.commonProvider.checkShift(this.store, today);
              if (!shift.currentOpen || shift.currentOpen <= now && shift.currentCloses >= now) {
                startMoment = now;
              } else if (shift.currentOpen) {
                startMoment = shift.currentOpen;
              }
            }
            if (startMoment.diff(orderDate, 'minutes') < TAKEAWAY_CANCEL_GRACE || moment(value.item.orderDate, 'YYYY-MM-DD HH:mm').diff(today, 'minutes') > this.settingsProvider.getConstantTakeAwayLimit()) {
              swal({
                title: 'Ingrese motivo de cancelación',
                input: 'textarea',
                allowEnterKey: false,
                allowEscapeKey: false,
                allowOutsideClick: false,
                inputAttributes: {
                  maxLength: '100'
                },
                inputValidator: (value) => {
                  if (!value) {
                    return 'Debe ingresar un motivo'
                  }
                }
              }).then(motive => {
                if (!motive.dismiss) {
                  this.paymentProvider.refundByOrder(value.item.id).then(res => {
                    this.orderProvider.updateStatusCancel(value.item, Enums.orderStatus.Cancelado, inc, userId, motive.value, Enums.cancelSource.restaurant);
                    this.emptyCancTA = false;
                    this.emptyPrep = value.source.children.length == 0;
                  }).catch(error => {
                    this.revertOnSource(value, inc, userId);
                    loader.dismiss();
                    swal('Error', 'No se puede cancelar, hubo un problema al realizar la devolución', 'warning');
                  });
                }
              })
            } else {
              swal({
                title: 'Error',
                html: 'El TakeAway solo puede ser cancelado antes de ' + TAKEAWAY_CANCEL_GRACE + ' minutos luego de haber sido creado, y antes de ' + this.settingsProvider.getConstantTakeAwayLimit() + ' minutos de la hora de retiro. ',
                type: 'error'
              });
              this.revertOnSource(value, inc, userId);
              loader.dismiss();
            }
          }
        }
        loader.dismiss();
      });
    });

    if (this.dragulaService) {
      this.dragulaService.destroy("dragAndDropLists");
      this.dragulaGroup = null;
    }
    if (!this.dragulaGroup) {
      this.dragulaGroup = this.dragulaService.createGroup('dragAndDropLists', {
        revertOnSpill: true,
        accepts: (el, target, source, sibling) => {
          // To avoid dragging from right to left container
          return (source.id != "Canc" && source.id != "CancTA" && source.id != "Serv" && source.id != "ServTA" && !(source.id == "Pron" && target.id == "Acept") && !(source.id == "Pron" && target.id == "CancTA") && !(source.id == "Prep" && this.emptyPrep) && !(source.id == "Pron" && this.emptyPron) && !(source.id == "Acept" && this.emptyAcept));
        }
      });
    }

    this.events.subscribe("orderTaUpdate", res => {
      this.badgeTa = res;
      this.allBadges = this.badgeTa + this.badgeTo + this.badgeBook;
    });
    this.events.subscribe("orderToUpdate", res => {
      this.badgeTo = res;
      this.allBadges = this.badgeTa + this.badgeTo + this.badgeBook;
    });
    this.events.subscribe("orderBookUpdate", res => {
      this.badgeBook = res;
      this.allBadges = this.badgeTa + this.badgeTo + this.badgeBook;
    });
    this.events.subscribe('SegmentsChangedFinished', res => {
      setTimeout(() => {
        this.checkHeights();
      }, 0);

    })
    this.notificationBadgesProvider.resetBadge('orderTo');
    this.badgeTo = 0;
  }

  revertOnSource(value, inc, userId) {
    switch (value.source.id) {
      case "Prep":
        this.orderProvider.updateStatus(value.item, Enums.orderStatus.Preparando, inc, userId);
        break;
      case "Acept":
        this.orderProvider.updateStatus(value.item, Enums.orderStatus.Aceptado, inc, userId);
        break;
      case "Pend":
        this.orderProvider.updateStatus(value.item, Enums.orderStatus.Pendiente, inc, userId);
        break;
    }
    this.segmentChanged();
  }


  cancelTableBookOrderRefactor(value, inc, userId) {
    return swal({
      title: 'Ingrese motivo de cancelación',
      input: 'textarea',
      allowEnterKey: false,
      allowEscapeKey: false,
      allowOutsideClick: false,
      inputAttributes: {
        maxLength: '100'
      },
      inputValidator: (value) => {
        if (!value) {
          return 'Debe ingresar un motivo'
        }
      }
    })
  }

  // show order modal
  viewOrder(order) {
    this.resetBadge();
    let modal = this.modalCtrl.create(ModalOrderPage, { order: order });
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

  segmentChanged() {
    if (this.orders) {
      if (this.orderType == Enums.orderType.Mesa) {
        this.taChange = false;
        document.documentElement.style
          .setProperty('--orderColumnWidth', 33 + '%');
        this.generateSortedOrderListsResto();
      }
      if (this.orderType == Enums.orderType.TakeAway) {
        document.documentElement.style
          .setProperty('--orderColumnWidth', 25 + '%');
        this.taChange = true;
        this.generateSortedOrderListsTakeAway();
      }

      if (this.orderType == Enums.orderType.Reserva) {
        document.documentElement.style
          .setProperty('--orderColumnWidth', 33 + '%');
        this.taChange = false;
        this.generateSortedOrderListsBookings();
      }
    }
    this.emptyPrep = this.filteredOrderListPrep.length == 0;
    this.emptyServe = this.filteredOrderListServ.length == 0;
    this.emptyCanc = this.filteredOrderListCanc.length == 0;
    this.emptyPron = this.filteredOrderListPron.length == 0;
    this.emptyAcept = this.filteredOrderListAcept.length == 0;
    this.emptyCancTA = this.filteredOrderListCancTA.length == 0;
    this.events.publish('SegmentsChangedFinished');
  }

  ionViewDidEnter() {
    this.checkHeights();
  }

  checkHeights() {
    document.documentElement.style
      .setProperty('--height2', 0 + 'px');
    document.documentElement.style
      .setProperty('--height3', 0 + 'px');
    document.documentElement.style
      .setProperty('--height4', 0 + 'px');
    document.documentElement.style
      .setProperty('--height5', 0 + 'px');
    document.documentElement.style
      .setProperty('--height6', 0 + 'px');

    let element = document.getElementById("orderColumnNone");

    let element2 = document.getElementById("orderColumnNtwo");

    let element3 = document.getElementById("orderColumnNthree");

    let element4 = document.getElementById("orderColumnNfour");

    let orderHeader = document.getElementById("orderHeader");
    let stickyMenu = document.getElementById("stickyHeader");

    var screeHeight = window.innerHeight - Number(window.getComputedStyle(orderHeader).height.split('px')[0]) - Number(window.getComputedStyle(stickyMenu).height.split('px')[0]);;

    if (element) {
      this.col1Height = 0;
      if (this.orderType == Enums.orderType.TakeAway) {
        this.col1Height = Number(window.getComputedStyle(element).height.split('px')[0]);
      }
      this.col2Height = Number(window.getComputedStyle(element2).height.split('px')[0]);
      this.col3Height = Number(window.getComputedStyle(element3).height.split('px')[0]);
      this.col4Height = Number(window.getComputedStyle(element4).height.split('px')[0]);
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
        document.documentElement.style
          .setProperty('--height2', res);
        document.documentElement.style
          .setProperty('--height3', res);
        document.documentElement.style
          .setProperty('--height4', res);
        document.documentElement.style
          .setProperty('--height5', res);
        document.documentElement.style
          .setProperty('--height6', res);
      } else {
        if (this.col2Height != max) {
          res = Number(max - this.col2Height) + 'px';
        }
        document.documentElement.style
          .setProperty('--height2', res);
        res = 0;
        if (this.col3Height != max) {
          res = Number(max - this.col3Height) + 'px';;
        }
        document.documentElement.style
          .setProperty('--height3', res);
        document.documentElement.style
          .setProperty('--height4', res);
        res = 0;
        if (this.col4Height != max) {
          res = Number(max - this.col4Height) + 'px';
        }
        document.documentElement.style
          .setProperty('--height5', res);
        document.documentElement.style
          .setProperty('--height6', res);
      }

    }
  }
  generateSortedOrderListsTakeAway() {
    this.filteredOrderListPend = this.orders.filter((order) => {
      return (order.status == Enums.orderStatus.Pendiente && order.orderType == Enums.orderType.TakeAway);
    });
    this.orderByTakeAwayHour(this.filteredOrderListPend);

    this.filteredOrderListAcept = this.orders.filter((order) => {
      return (order.status == Enums.orderStatus.Aceptado && order.orderType == Enums.orderType.TakeAway);
    })
    this.orderByTakeAwayHour(this.filteredOrderListAcept);

    this.filteredOrderListPron = this.orders.filter((order) => {
      return (order.status == Enums.orderStatus.Pronto && order.orderType == Enums.orderType.TakeAway);
    });
    this.orderByTakeAwayHour(this.filteredOrderListPron);

    this.filteredOrderListCancTA = this.orders.filter((order) => {
      return (order.status == Enums.orderStatus.Cancelado && order.orderType == Enums.orderType.TakeAway);
    });
    this.orderByTakeAwayHour(this.filteredOrderListCancTA);
  }

  generateSortedOrderListsResto() {
    this.filteredOrderListPrep = this.orders.filter((order) => {
      return (order.status == Enums.orderStatus.Preparando && order.orderType == Enums.orderType.Mesa);
    });
    this.filteredOrderListServ = this.orders.filter((order) => {
      return (order.status == Enums.orderStatus.Servido && order.orderType == Enums.orderType.Mesa);
    });
    this.filteredOrderListCanc = this.orders.filter((order) => {
      return (order.status == Enums.orderStatus.Cancelado && order.orderType == Enums.orderType.Mesa);
    });
  }
  generateSortedOrderListsBookings() {
    this.filteredOrderListPrep = this.orders.filter((order) => {
      return (order.status == Enums.orderStatus.Preparando && order.orderType == Enums.orderType.Reserva);
    });
    this.filteredOrderListServ = this.orders.filter((order) => {
      return (order.status == Enums.orderStatus.Servido && order.orderType == Enums.orderType.Reserva);
    });
    this.filteredOrderListCanc = this.orders.filter((order) => {
      return (order.status == Enums.orderStatus.Cancelado && order.orderType == Enums.orderType.Reserva);
    });
  }

  orderByTakeAwayHour(list) {
    list.sort(function(a, b) {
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
    if (order.extras) { order.extras.forEach(extra => { total += Number(extra.price); }); }
    return total;
  }

  openMenu() {
    this.menu.open();
  }

  subscribeToTakeAway(storeId: string, status: string) {
    return this.orderProvider.subscribeToTakeAwayChanges(storeId, status);
  }


}
