import { ErrorLog } from './../../models/errorlog';
import { PaymentProvider } from './../../providers/payment/payment';
import { ScreenOrientation } from '@ionic-native/screen-orientation';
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


/*
  Generated class for the LoginPage page.

  See http://ionicframework.com/docs/v2/components/#navigation for more info on
  Ionic pages and navigation.
*/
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
  filteredOrderListServTA: Array<Order>;
  filteredOrderListPron: Array<Order>;
  emptyPrep: boolean;
  emptyServe: boolean;
  emptyCanc: boolean;
  emptyCancTA: boolean;
  emptyAcept: boolean;
  emptyPron: boolean;
  taChange: boolean;
  emptyServTA: boolean;
  order: Order;
  orderType: string;
  orderStatus: Enums.orderStatus;
  closed: boolean;
  dragulaGroup: Group;
  cancelMotive: string;
  badgeTa: number = 0;
  badgeTo: number = 0;
  badgeBook: number = 0;
  pinMenu: boolean;
  subscription: Subscription;
  store: Store;

  constructor(public modalCtrl: ModalController, public navParams: NavParams,
    public orderProvider: OrderProvider, private dragulaService: DragulaService, public tableOpeningProvider: TableMovementsProvider,
    public notificationBadgesProvider: NotificationBadgesProvider, public events: Events, 
    public generalProvider: GeneralProvider,
    public menu: MenuController, public userProvider: UserProvider,
    private paymentProvider: PaymentProvider, public loadingCtrl: LoadingController, public logProvider: LogProvider, public storeProvider: StoreProvider,
    private screenOrientation: ScreenOrientation, public commonProvider: CommonCodeProvider, public bookingProvider: BookingProvider) {
    this.screenOrientation.lock(this.screenOrientation.ORIENTATIONS.LANDSCAPE);
    this.pinMenu = this.userProvider.getPinUnPin();
    this.events.subscribe("pinUnPin", value => {
      this.pinMenu = value;
    });
    this.taChange = false;
    this.store = this.storeProvider.getCurrent();

    this.filteredOrderListPend = new Array<Order>();
    this.filteredOrderListPron = new Array<Order>();
    this.filteredOrderListPrep = new Array<Order>();
    this.filteredOrderListServ = new Array<Order>();
    this.filteredOrderListCanc = new Array<Order>();
    this.filteredOrderListAcept = new Array<Order>();
    this.filteredOrderListServTA = new Array<Order>();
    this.filteredOrderListCancTA = new Array<Order>();
    this.order = this.navParams.get('order');
    this.orderType = Enums.orderType.Mesa;
    this.closed = false;
    if (this.order) {
      this.viewOrder(this.order);
    }
    this.orderProvider.ordersSubject.subscribe(res => {
      this.orders = res;
      this.emptyPrep = this.filteredOrderListPrep.length == 0;
      if (this.orders) {
        this.segmentChanged();
      }
    });
    this.init();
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

    this.generateSortedOrderListsResto();
    this.emptyPrep = this.filteredOrderListPrep.length == 0;
    this.emptyServe = this.filteredOrderListServ.length == 0;
    this.emptyCanc = this.filteredOrderListCanc.length == 0;
    this.emptyPron = this.filteredOrderListPron.length == 0;
    this.emptyAcept = this.filteredOrderListAcept.length == 0;
    this.emptyServTA = this.filteredOrderListServTA.length == 0;
    this.emptyCancTA = this.filteredOrderListCancTA.length == 0;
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
          if(value.item.orderType == Enums.orderType.Reserva){
            this.bookingProvider.getBookingById(value.item.bookingId).then(book =>{
              let booking: any = book
              let timenow = moment(moment.now()).format('YYYY-MM-DD HH:mm:ss');
              let a = moment(booking.bookingDate,'YYYY-MM-DD').format('YYYY-MM-DD') + ' ' + moment(booking.bookingHour, 'HH:mm:ss').format('HH:mm:ss');
              let ahour = moment(a, 'YYYY-MM-DD HH:mm:ss').format('YYYY-MM-DD HH:mm:ss')
              let dif = moment(ahour).diff(timenow, 'hours');
              if(dif < 1){
                swal({
                  title: 'Ingrese un motivo para la cancelación',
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
                      this.orderProvider.updateCancelMotive(id, res.value, inc, userId);
                      this.orderProvider.updateStatus(id, Enums.orderStatus.Cancelado, inc, userId, res.value);
                      this.emptyCanc = false;
                      this.emptyPrep = value.source.children.length == 0;
                  }
                });
            }
            else{
              swal({
                title: 'Error',
                html:'Solo se puede cancelar un TakeAway en los primeros 10 minutos de haberse realizado el mismo',
                type: 'error'
              });
            }
          });
        }
        else{
          swal({
            title: 'Ingrese un motivo para la cancelación',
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
              this.orderProvider.updateCancelMotive(id, res.value, inc, userId);
              this.orderProvider.updateStatus(value.item, Enums.orderStatus.Cancelado, inc, userId, res.value);
              this.emptyCanc = false;
              this.emptyPrep = value.source.children.length == 0;

            }
          });
        }
      }
        if (value.target.id == "Pron") {
          this.orderProvider.updateStatus(value.item, Enums.orderStatus.Pronto, inc, userId);
          this.emptyPron = false;
          this.emptyPrep = value.source.children.length == 0;
        }
        if (value.target.id == "Acept") {
          this.orderProvider.updateStatus(value.item, Enums.orderStatus.Aceptado, inc, userId);
          this.emptyAcept = false;
          this.emptyPrep = value.source.children.length == 0;
        }
        if (value.target.id == "ServTA") {
          this.orderProvider.updateStatus(value.item, Enums.orderStatus.Servido, inc, userId);
          this.emptyServTA = false;
          this.emptyPrep = value.source.children.length == 0;
        }
        if (value.target.id == "CancTA") {
          let today = moment(moment.now());
          let todayday = this.commonProvider.getDayOfWeek(today.day());
          if(this.store.daysSchedule[todayday].open24Hours){       
          let now = moment(moment.now()).format('YYYY-MM-DD HH:mm');
          let nowmoment = moment(now, 'YYYY-MM-DD HH:mm');
          let orderDate = moment(value.item.madeAt, 'YYYY-MM-DD HH:mm');
            if(nowmoment.diff(orderDate, 'minutes') >= 0 && nowmoment.diff(orderDate, 'minutes') < 10){
              this.paymentProvider.refundByOrder(value.item.tableOpeningId).then(res => {
                this.orderProvider.updateStatus(id, Enums.orderStatus.Cancelado, inc, userId);
                this.emptyCancTA = false;
                this.emptyPrep = value.source.children.length == 0;
              }).catch(error => {
                this.orderProvider.updateStatus(id, Enums.orderStatus.Pendiente, inc, userId);
                this.generalProvider.getServerIncremental().then(time => {
                  let errors: ErrorLog = {
                    error: error,
                    date: time,
                    userId: this.store.id,
                    page: "OrderPage",
                    function: "init L111",
                    module: "adminApp"
                  };
                  this.logProvider.addError(errors).catch(error => { console.log(error); });
                  this.generalProvider.logErrors(errors).catch(error => { console.log(error); });
                  this.generalProvider.sendErrorViaEmail(errors).catch(error => { console.log(error); });
                });
                swal('Error', 'No se puede cancelar, hubo un problema al realizar la devolción', 'warning');
              });
            }
            else{
              swal({
                title: 'Error',
                html:'Solo se puede cancelar un TakeAway en los primeros 10 minutos de haberse realizado el mismo',
                type: 'error'
              });
            }
          }
          else{
            if(this.store.daysSchedule[todayday].firstOpen){
              let now = moment();
              let nowFormat = moment(now).format('YYYY-MM-DD');
              let nowFormatM = moment(moment(), 'YYYY-MM-DD HH:mm');
              let firstopen = moment(nowFormat + " " + this.store.daysSchedule[todayday].firstOpen, 'YYYY-MM-DD HH:mm');
              let firstcloses = moment(nowFormat + " " + this.store.daysSchedule[todayday].firstCloses, 'YYYY-MM-DD HH:mm');
              let orderDate = moment(value.item.madeAt, 'YYYY-MM-DD HH:mm');
              if(orderDate.isBetween(firstopen, firstcloses)){
                if(nowFormatM.diff(orderDate, 'minutes') >= 0 && nowFormatM.diff(orderDate, 'minutes') < 10){
                  this.paymentProvider.refundByOrder(value.item.tableOpeningId).then(res => {
                    this.orderProvider.updateStatus(id, Enums.orderStatus.Cancelado, inc, userId);
                    this.emptyCancTA = false;
                    this.emptyPrep = value.source.children.length == 0;
                  }).catch(error => {
                    this.orderProvider.updateStatus(id, Enums.orderStatus.Pendiente, inc, userId);
                    this.generalProvider.getServerIncremental().then(time => {
                      let errors: ErrorLog = {
                        error: error,
                        date: time,
                        userId: this.store.id,
                        page: "OrderPage",
                        function: "init L111",
                        module: "adminApp"
                      };
                      this.logProvider.addError(errors).catch(error => { console.log(error); });
                      this.generalProvider.logErrors(errors).catch(error => { console.log(error); });
                      this.generalProvider.sendErrorViaEmail(errors).catch(error => { console.log(error); });
                    });
                    swal('Error', 'No se puede cancelar, hubo un problema al realizar la devolción', 'warning');
                  });
                }
                else{
                  swal({
                    title: 'Error',
                    html:'Solo se puede cancelar un TakeAway en los primeros 10 minutos de haberse realizado el mismo',
                    type: 'error'
                  });
                }
              }
              else if(this.store.daysSchedule[todayday].secondOpen){  
              let secondopen = moment(nowFormat + " " + this.store.daysSchedule[todayday].secondOpen, 'YYYY-MM-DD HH:mm' );
              let secondcloses = moment(nowFormat + " " + this.store.daysSchedule[todayday].secondCloses, 'YYYY-MM-DD HH:mm' );
                if(orderDate.isBetween(secondopen, secondcloses)){
                  if(nowFormatM.diff(orderDate, 'minutes') >= 0 && nowFormatM.diff(orderDate, 'minutes') < 10){
                    this.paymentProvider.refundByOrder(value.item.tableOpeningId).then(res => {
                      this.orderProvider.updateStatus(id, Enums.orderStatus.Cancelado, inc, userId);
                      this.emptyCancTA = false;
                      this.emptyPrep = value.source.children.length == 0;
                    }).catch(error => {
                      this.orderProvider.updateStatus(id, Enums.orderStatus.Pendiente, inc, userId);
                      this.generalProvider.getServerIncremental().then(time => {
                        let errors: ErrorLog = {
                          error: error,
                          date: time,
                          userId: this.store.id,
                          page: "OrderPage",
                          function: "init L111",
                          module: "adminApp"
                        };
                        this.logProvider.addError(errors).catch(error => { console.log(error); });
                        this.generalProvider.logErrors(errors).catch(error => { console.log(error); });
                        this.generalProvider.sendErrorViaEmail(errors).catch(error => { console.log(error); });
                      });
                      swal('Error', 'No se puede cancelar, hubo un problema al realizar la devolción', 'warning');
                    });
                  }
                  else{
                    swal({
                      title: 'Error',
                      html:'Solo se puede cancelar un TakeAway en los primeros 10 minutos de haberse realizado el mismo',
                      type: 'error'
                    });
                  }
                }
              }
            }
          }
        }
        loader.dismiss();
      });
    });
   
    if(this.dragulaService){
      this.dragulaService.destroy("dragAndDropLists");
      this.dragulaGroup=null;
    }
    if(!this.dragulaGroup){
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
      case "Mesas": {
        this.notificationBadgesProvider.resetBadge('orderTo');
        this.badgeTo = 0;
        break;
      }
      case "Take Away": {
        this.notificationBadgesProvider.resetBadge('orderTa');
        this.badgeTa = 0;
        break;
      }
      case "Reservas": {
        this.notificationBadgesProvider.resetBadge('orderBook');
        this.badgeBook = 0;
        break;
      }
    }
  }

  segmentChanged() {
    if (this.orders) {
      if (this.orderType == "Mesas") {
        this.taChange = false;
        this.generateSortedOrderListsResto();
      }

      if (this.orderType == "Take Away") {
        this.taChange = true;
        this.generateSortedOrderListsTakeAway();
      }

      if (this.orderType == "Reservas") {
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
    this.emptyServTA = this.filteredOrderListServTA.length == 0;
  }
  generateSortedOrderListsTakeAway() {
    this.subscribeToTakeAway(this.store.id, Enums.orderStatus.Pendiente).subscribe(orders => {
      this.filteredOrderListPend = orders;
      this.orderByTakeAwayHour(this.filteredOrderListPend);
    });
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
    this.filteredOrderListServTA = this.orders.filter((order) => {
      return (order.status == Enums.orderStatus.Servido && order.orderType == Enums.orderType.TakeAway);
    });
    this.orderByTakeAwayHour(this.filteredOrderListServTA);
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
