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
import { ModaltakeawaytimePage } from '../modaltakeawaytime/modaltakeawaytime';
import { PushNotificationProvider } from '../../providers/pushNotifications/pushNotifications';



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
    public commonProvider: CommonCodeProvider, public bookingProvider: BookingProvider, public settingsProvider: SettingProvider, public commonCodeProvider:CommonCodeProvider,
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

    this.orderProvider.ordersSubject.subscribe(res => {
      this.orders = res;
      this.prepareFormat();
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
        content: 'Moviendo orden...',
      });
      loader.present();
      this.generalProvider.getServerIncremental().then(inc => {
        let id = value.item.id;
        let userId = value.item.userId;
        this.emptyPrep = false;
        this.filteredOrderListPrep.length;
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
                this.cancelTableBookOrderRefactor(value, inc, userId);
                loader.dismiss();
              }
              else {
                swal({
                  title: 'Error',
                  html: 'Solo se puede cancelar la orden de una reserva hasta ' + this.settingsProvider.getConstantBookingCancelLimit() + ' minutos antes de la misma',
                  type: 'error'
                });
                this.revertOnSource(value, inc, userId);
                loader.dismiss();
              }
            });
          } else {
            this.cancelTableBookOrderRefactor(value, inc, userId);
            loader.dismiss();
          }
        }
        if (value.target.id == "Pron") {
          this.orderProvider.updateStatus(value.item, Enums.orderStatus.Pronto, inc, userId);
          this.emptyPron = false;
          this.emptyPrep = value.source.children.length == 0;
        }
        if (value.target.id == "Acept") {
          if(value.item.orderType == Enums.orderType.TakeAway){
           let modal = this.modalCtrl.create(ModaltakeawaytimePage, {order: value.item});
           modal.present();
           modal.onDidDismiss((data)=>{
            this.orderProvider.updateStatus(value.item, Enums.orderStatus.Aceptado, inc, userId);
            this.pushNotificationProvider.sendPush('Take Away Aceptado!', 'Tu Take Away ha sido aceptado por ' + value.item.store.name + '. El tiempo de espera estimado es de ' + data.estimated + '.', value.item.userId);
            this.emptyAcept = false;
            this.emptyPrep = value.source.children.length == 0;
           });
           
          }
          else{
            this.orderProvider.updateStatus(value.item, Enums.orderStatus.Aceptado, inc, userId);
            this.emptyAcept = false;
            this.emptyPrep = value.source.children.length == 0;
          }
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
            if (this.store.daysSchedule[todayday].firstOpen) {
              let nowFormat = moment(now).format('YYYY-MM-DD');
              let firstopen = moment(nowFormat + " " + this.store.daysSchedule[todayday].firstOpen, 'YYYY-MM-DD HH:mm');
              let firstcloses = moment(nowFormat + " " + this.store.daysSchedule[todayday].firstCloses, 'YYYY-MM-DD HH:mm');
              if (this.commonCodeProvider.checkIfIneedToAddOneDay(nowFormat,this.store.daysSchedule[todayday].firstOpen,this.store.daysSchedule[todayday].firstCloses)) {
                firstcloses.add(1, 'day');
              }
              if (now > firstopen && now < firstcloses) {
                startMoment = now;
              } else if (now < firstopen) {
                startMoment = firstopen;
              }
              else if (now > firstcloses && this.store.daysSchedule[todayday].secondShift) {
                let secondopen = moment(nowFormat + " " + this.store.daysSchedule[todayday].secondOpen, 'YYYY-MM-DD HH:mm');
                let secondcloses = moment(nowFormat + " " + this.store.daysSchedule[todayday].secondCloses, 'YYYY-MM-DD HH:mm');
                if (now > secondopen && now < secondcloses) {
                  startMoment = secondopen;
                } else {
                  startMoment = now;
                }
              }
            }
          }
          if (startMoment.diff(orderDate, 'minutes') < this.settingsProvider.getConstantTakeAwayLimit()) {
            swal({
              title: 'Ingrese motivo de cancelación',
              input: 'textarea',
              allowEnterKey: false,
              allowEscapeKey: false,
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
                this.paymentProvider.refundByOrder(value.item.tableOpeningId).then(res => {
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
              html: 'No se puede cancelar un TakeAway pasados los ' + this.settingsProvider.getConstantTakeAwayLimit() + ' minutos luego de haber creado.',
              type: 'error'
            });
            this.revertOnSource(value, inc, userId);
            loader.dismiss();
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
    });
    this.events.subscribe("orderToUpdate", res => {
      this.badgeTo = res;
    });
    this.events.subscribe("orderBookUpdate", res => {
      this.badgeBook = res;
    });
    this.events.subscribe('SegmentsChangedFinished', res => {
      setTimeout(() => {
        this.checkHeights();
      }, 0);

    })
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
    swal({
      title: 'Ingrese motivo de cancelación',
      input: 'textarea',
      allowEnterKey: false,
      allowEscapeKey: false,
      inputAttributes: {
        maxLength: '100'
      },
      inputValidator: (value) => {
        if (!value) {
          return 'Debe ingresar un motivo'
        }
      }
    }).then(res => {
      if (!res.dismiss) {
        this.orderProvider.updateStatusCancel(value.item, Enums.orderStatus.Cancelado, inc, userId, res.value, Enums.cancelSource.restaurant);
        this.emptyCanc = false;
        this.emptyPrep = value.source.children.length == 0;
      }
    });
  }

  setClosedVariable() {
    if (this.order.tableOpeningId && this.order.orderType == Enums.orderType.Mesa) {
      this.tableOpeningProvider.getIfTableOpeningFromOrder(this.order.tableOpeningId).then(res => {
        let tOpening: any = res;
        this.closed = tOpening.closed;
      });
    }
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
    this.orders = this.orderProvider.getOrdersMemory();
    if (this.orders) {
      if (this.orderType == Enums.orderType.Mesa) {
        this.taChange = false;
        this.generateSortedOrderListsResto();
      }

      if (this.orderType == Enums.orderType.TakeAway) {
        this.taChange = true;
        this.generateSortedOrderListsTakeAway();
      }

      if (this.orderType == Enums.orderType.Reserva) {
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
      .setProperty('--height1', 0 + 'px');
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
      this.col1Height = Number(window.getComputedStyle(element).height.split('px')[0]);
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
          .setProperty('--height1', res);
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
          .setProperty('--height1', res);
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
    this.filteredOrderListPrep = this.orders.filter((order) => {
      return (order.status == Enums.orderStatus.Aceptado && order.orderType == Enums.orderType.TakeAway);
    });
    this.orderByTakeAwayHour(this.filteredOrderListPrep);
    this.filteredOrderListPron = this.orders.filter((order) => {
      return (order.status == Enums.orderStatus.Pronto && order.orderType == Enums.orderType.TakeAway);
    });
    this.orderByTakeAwayHour(this.filteredOrderListPron);
    this.filteredOrderListAcept = this.orders.filter((order) => {
      return (order.status == Enums.orderStatus.Aceptado && order.orderType == Enums.orderType.TakeAway);
    })
    this.orderByTakeAwayHour(this.filteredOrderListAcept);
    this.filteredOrderListCancTA = this.orders.filter((order) => {
      return (order.status == Enums.orderStatus.Cancelado && order.orderType == Enums.orderType.TakeAway);
    });
    this.orderByTakeAwayHour(this.filteredOrderListCancTA);
  }

  generateSortedOrderListsResto() {
    this.filteredOrderListPend = this.orders.filter((order) => {
      return (order.status == Enums.orderStatus.Pendiente && order.orderType == Enums.orderType.Mesa);
    });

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
    this.filteredOrderListPend = this.orders.filter((order) => {
      return (order.status == Enums.orderStatus.Pendiente && order.orderType == Enums.orderType.Reserva);
    });
    this.orderByTakeAwayHour(this.filteredOrderListPend);
    this.filteredOrderListPrep = this.orders.filter((order) => {
      return (order.status == Enums.orderStatus.Preparando && order.orderType == Enums.orderType.Reserva);
    });
    this.orderByTakeAwayHour(this.filteredOrderListPrep);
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
