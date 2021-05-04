import { PaymentProvider } from './../../providers/payment/payment';
import { Component } from '@angular/core';
import { ModalController, NavParams, Events, LoadingController } from 'ionic-angular';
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
import { TAKEAWAY_SERV_TIME, BOOKING_ORDER_SERVE_LIMIT, TAKE_AWAY_SOUND_TIME, AUTO_ACCEPT_INTERVAL } from '../../providers/constants';
import { SoundsProvider } from '../../providers/sounds/sounds';
import { SRIntegrationProvider } from '../../providers/SRIntegration/SRIntegration';
import { User } from '../../models/user';
import { TableOpeningFamily } from '../../models/tableOpeningFamily';
import { LoadingProvider } from '../../providers/loading/loading';
import { BluetoothSerial } from '@ionic-native/bluetooth-serial';
import * as msg from '../../providers/errors';
const MINUTES_TO_CANCEL_TA_ORDER = 15;



@Component({
  selector: 'page-order',
  templateUrl: 'order.html',

})
export class OrderPage {
  takeAwayOrders: Array<Order>;
  orderTAListPend: Array<Order>;
  emptyTOPrep: boolean = true;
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
    public modalCtrl: ModalController, public navParams: NavParams, public generalProvider: GeneralProvider,
    public orderProvider: OrderProvider, private dragulaService: DragulaService, public tableOpeningProvider: TableMovementsProvider,
    public notificationBadgesProvider: NotificationBadgesProvider, public events: Events, public bookingProvider: BookingProvider,
    public userProvider: UserProvider, public commonCodeProvider: CommonCodeProvider, public storeProvider: StoreProvider,
    private paymentProvider: PaymentProvider, public loadingCtrl: LoadingController, public logProvider: LogProvider,
    public settingsProvider: SettingProvider, public pushNotificationProvider: PushNotificationProvider, public soundProvider: SoundsProvider,
    public srIntegrationProvider: SRIntegrationProvider, public loadingProvider: LoadingProvider,
    private bluetoothSerial: BluetoothSerial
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
    }, AUTO_ACCEPT_INTERVAL)
  }

  generateSortedOrderListsTakeAway() {
    if (this.takeAwayOrders && this.takeAwayOrders.length > 0) {
      this.orderTAListPend = this.takeAwayOrders.filter((order) => {
        return (order.status == Enums.orderStatus.Pendiente && order.orderType == Enums.orderType.TakeAway);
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
    if (this.takeAwayOrders && !this.user.isSuperUser && this.store.autoTakeAway) {
      let pendingOrders = this.takeAwayOrders.filter(to => { return to.status == Enums.orderStatus.Pendiente });
      for (let i = 0; i < pendingOrders.length; i++) {
        const taOrder = pendingOrders[i];
        let inc = await this.generalProvider.getServerIncremental();
        try {
          if (!this.autoAcceptOrders.find(oId => { return oId == taOrder.id })) {
            this.autoAcceptOrders.push(taOrder.id);
            await this.paymentProvider.confirmPayment(taOrder.id);
            await this.orderProvider.updateStatus(taOrder, Enums.orderStatus.Aceptado, inc, taOrder.userId, true).then(()=>{
              this.paymentProvider.getPaymentByTakeAwayId(taOrder.tableOpeningId).then((payment)=>{
                this.listBluetoothDevices().then((devices)=>{
                  this.connect(devices[0].address).then(async ()=>{
                      let items = ``;
                      let guestComment = ``;
                      let separador = "{center}***************************"
                        for (let i = 0; i < taOrder.items.length; i++) {
                          const item = taOrder.items[i];
                          items += `{b}${item.name}{/b} x ${item.quantity}{br}`;
                          if(item.options){
                            for (let n = 0; n < item.options.length; n++) {
                              const option = item.options[n];
                              items += `${option.name}{br}`
                            }
                          }
                        }
                        if(taOrder.guestComment){
                          guestComment = `{left}Comentario: ${taOrder.guestComment}`;
                        }
                        let title = `{center}{b}MENOO{/b}`;
                        let subTitle = `{center}Nuevo TakeAway`;
                        let cliente = `{left}Cliente:{br} ${taOrder.userName}`;
                        let horaRetiro = `{left}Hora de retiro: {br} ${moment(taOrder.orderDate).format('HH:mm')}`;
                        let numeroOrden = `{left}Numero de Orden: {br} ${taOrder.orderNumber}`;
                        let metodoPago = ``
                        if(payment)
                          metodoPago = `{left}Metodo de Pago: ${payment.payMethod}`
                        let pedidoPago = `{center}Pedido {b}YA PAGO{/b}`;
                        let datos = title + `{br}{br}` + subTitle + `{br}{br}` + separador + `{br}{br}` + 
                        cliente + `{br}{br}` + horaRetiro + `{br}{br}` + numeroOrden + `{br}{br}` + items + `{br}{br}` + 
                        metodoPago + `{br}{br}` + separador + `{br}{br}` + pedidoPago;
                      this.printText(datos).then(()=>{
                        this.feedPaper(13).then(()=>{
                          this.disconnect();
                        });
                      });
                  });
                });
              });
            });
            this.events.publish('statusFinished');
          }
        }
        catch (err) {
          swal({
            title: msg.ERROR_CANT_CONFIRM_ORDER,
            html: msg.ERROR_CANT_CONFIRM_CLIENT_PAYMENT,
            type: 'error'
          });
          await this.orderProvider.updateStatus(taOrder, taOrder.status, inc, taOrder.userId, false)
          this.events.publish('statusFinished')
        }
      }
    }
  }



  startSubjectSubscriptions() {
    this.takeAwaySubscription = this.orderProvider.takeAwayOrdersSubject.subscribe(res => {
      this.takeAwayOrders = res;
      this.takeAwayOrders = this.takeAwayOrders.sort((a,b)=>{
        if(a.orderDate > b.orderDate)
          return -1;
        if(a.orderDate < b.orderDate)
          return 1;
        return 0;
      })
        if (!this.statusUpdateInProgress) {
          this.addTimerToTa();
        }
    });
  }

  addTimerToTa() {
    return new Promise<void>((resolve) => {
      if (this.orderTAListPend && this.orderTAListPend.length > 0) {
        let result;
        return this.generalProvider.getServerTime().then(time => {
          let now = moment(time, 'YYYY-MM-DD HH:mm:ss');
          this.orderTAListPend.forEach(taOrder => {
            result = this.commonCodeProvider.checkShift(this.store, moment(taOrder.madeAt));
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
        })
      } else {
        clearInterval(this.interval);
        resolve();
      }
    })
  }

  addTimerToCancel(taOrder, time) {
    let orderAceptLimit = moment(moment(time).add(MINUTES_TO_CANCEL_TA_ORDER, 'minutes').format('YYYY-MM-DD HH:mm'));
    let diff = orderAceptLimit.diff(this.generalProvider.getCalculatedTime(), 'minutes');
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

    this.events.subscribe("orderTaUpdate", res => {
      this.badgeTa = res;
    });
    this.resetBadge();
  }

  deviceChangeOrderStatus(takeAway: Order) {
    this.loadingProvider.present('cargando...');
    this.generalProvider.getServerIncremental().then(inc => {
      switch (takeAway.status) {
        case 'pendiente':
          this.paymentProvider.confirmPayment(takeAway.id).then(token => {
            this.orderProvider.updateStatus(takeAway, Enums.orderStatus.Aceptado, inc, takeAway.userId, true).then(res => {
              this.paymentProvider.getPaymentByTakeAwayId(takeAway.tableOpeningId).then((payment)=>{
                this.listBluetoothDevices().then((devices)=>{
                  this.connect(devices[0].address).then(async ()=>{
                      let items = ``;
                      let guestComment = ``;
                      let separador = "{center}***************************"
                        for (let i = 0; i < takeAway.items.length; i++) {
                          const item = takeAway.items[i];
                          items += `{b}${item.name}{/b} x ${item.quantity}{br}`;
                          if(item.options){
                            for (let n = 0; n < item.options.length; n++) {
                              const option = item.options[n];
                              items += `${option.name}{br}`
                            }
                          }
                        }
                        if(takeAway.guestComment){
                          guestComment = `{left}Comentario: ${takeAway.guestComment}`;
                        }
                        let title = `{center}{b}MENOO{/b}`;
                        let subTitle = `{center}Nuevo TakeAway`;
                        let cliente = `{left}Cliente:{br} ${takeAway.userName}`;
                        let horaRetiro = `{left}Hora de retiro: {br} ${moment(takeAway.orderDate).format('HH:mm')}`;
                        let numeroOrden = `{left}Numero de Orden: {br} ${takeAway.orderNumber}`;
                        let metodoPago = ``
                        if(payment)
                          metodoPago = `{left}Metodo de Pago: ${payment.payMethod}`
                        let pedidoPago = `{center}Pedido {b}YA PAGO{/b}`;
                        let datos = title + `{br}{br}` + subTitle + `{br}{br}` + separador + `{br}{br}` + 
                        cliente + `{br}{br}` + horaRetiro + `{br}{br}` + numeroOrden + `{br}{br}` + items + `{br}{br}` + 
                        metodoPago + `{br}{br}` + separador + `{br}{br}` + pedidoPago;
                      this.printText(datos).then(()=>{
                        this.feedPaper(13).then(()=>{
                          this.disconnect();
                        });
                      });
                  });
                });
              });
              this.loadingProvider.dismiss();
              this.events.publish('statusFinished');
            })
          }).catch(() => {
            swal({
              title: msg.ERROR_CANT_CONFIRM_ORDER,
              html: msg.ERROR_CANT_CONFIRM_CLIENT_PAYMENT,
              type: 'error'
            });
            this.orderProvider.updateStatus(takeAway, takeAway.status, inc, takeAway.userId, false).then(res => {
              this.events.publish('statusFinished');
              this.loadingProvider.dismiss();
            })
          });
          break;
        case 'aceptado':
          this.generalProvider.getServerTime().then(time => {
            let now = moment(time, 'YYYY-MM-DD HH:mm');
            let taTime = moment(takeAway.orderDate, 'YYYY-MM-DD HH:mm')
            if (taTime.diff(now, 'minutes') <= TAKEAWAY_SERV_TIME) {
              this.paymentProvider.confirmPayment(takeAway.id).then(paymentId => {
                this.orderProvider.updateStatus(takeAway, Enums.orderStatus.Pronto, inc, takeAway.userId, true).then(res => {
                  this.events.publish('statusFinished');
                  this.loadingProvider.dismiss();
                })
              }).catch(() => {
                swal({
                  title: msg.ERROR_CANT_CONFIRM_ORDER,
                  html: msg.ERROR_CANT_CONFIRM_CLIENT_PAYMENT,
                  type: 'error'
                });
                this.orderProvider.updateStatus(takeAway, takeAway.status, inc, takeAway.userId, false).then(res => {
                  this.events.publish('statusFinished');
                  this.loadingProvider.dismiss();
                })
              });
            }
            else {
              swal({
                title: msg.ERROR_CANT_UPDATE_ORDER,
                html: msg.ERROR_CANT_SERVE_ORDER_TIME,
                type: 'error'
              });
              this.orderProvider.updateStatus(takeAway, takeAway.status, inc, takeAway.userId, false).then(res => {
                this.events.publish('statusFinished');
                this.loadingProvider.dismiss();
              })
            }
          })
          break;
      }
    });
  }

  deviceCancelOrder(takeAway: Order) {
    this.generalProvider.getServerIncremental().then(inc => {
      this.commonCodeProvider.cancelSwalConfirmation().then(motive => {
        this.statusInProgress();
        if (!motive.dismiss) {
          this.paymentProvider.refundByOrder(takeAway.id).then(res => {
            this.orderProvider.updateStatusCancel(takeAway, Enums.orderStatus.Cancelado, inc, takeAway.userId, motive.value, Enums.cancelSource.restaurant).then(res => {
              this.srIntegrationProvider.checkCancelSR(this.store, takeAway);
              this.events.publish('statusFinished')
            })
          }).catch(error => {
            swal('Error', msg.ERROR_CANT_CANCEL_REFUND_ISSUES, 'warning');
            this.events.publish('statusFinished')
          });
        } else {
          this.events.publish('statusFinished')
        }
      });
    });
  }

  statusInProgress() {
    this.statusUpdateInProgress = true;
    this.events.subscribe('statusFinished', () => {
      clearInterval(this.interval);
      this.addTimerToTa();
      this.events.unsubscribe('statusFinished')
    })
  }

  finishSucces(loader) {
    loader.dismiss();
    this.statusUpdateInProgress = false;
  }


  // show order modal
  viewOrder(order) {
    this.resetBadge();
    let modal = this.modalCtrl.create(ModalOrderPage, { order: order }, {cssClass: 'modal-order'});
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
    if (order.extras) { order.extras.forEach(extra => { total += Number(extra.price); }); }
    return total;
  }

  listBluetoothDevices() {
    return new Promise<any>((resolve, reject) => {
      this.win.DatecsPrinter.listBluetoothDevices((success) => resolve(success), (error) => reject(error));
    });
  }

  connect(deviceAddress: string): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      setTimeout(() => this.win.DatecsPrinter.connect(deviceAddress, (success) => resolve(success), (error) => reject(error)), this.defaultTimeOut);
    });
  }

  disconnect(): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      this.win.DatecsPrinter.disconnect((success) => resolve(success), (error) => reject(error))
    });
  }

  feedPaper(lines: Number): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      this.win.DatecsPrinter.feedPaper(lines, (success) => resolve(success), (error) => reject(error));
    });
  }

  printText(text: string, charset: string = 'ISO-8859-1'): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      this.win.DatecsPrinter.printText(text, charset, (success) => resolve(success), (error) => reject(error));
    });
  }
}
