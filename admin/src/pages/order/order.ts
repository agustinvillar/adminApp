import { PaymentProvider } from './../../providers/payment/payment';
import { SettingProvider } from '../../providers/setting/setting';
import { Component } from '@angular/core';
import { NavController, ModalController, NavParams, Events, MenuController, Loading, LoadingController  } from 'ionic-angular';
import { ModalOrderPage } from "../modal-order/modal-order";
import { OrderProvider } from "../../providers/order/order";
import { Order } from "../../models/order";
import { DragulaService, Group } from 'ng2-dragula';
import { TableMovementsProvider } from '../../providers/tableMovements/tableMovements';
import { NotificationBadgesProvider } from '../../providers/notificationBadges/notificationBadges';
import { mercadoPago } from '../../app/app.module';
import * as Enums from '../../app/enums';
import { GeneralProvider } from '../../providers/API/general/general';
import swal from 'sweetalert2';
import { UserProvider } from '../../providers/user/user';
import { LogProvider } from '../../providers/log/log';
import { Subscription } from 'rxjs';
import { StoreProvider } from '../../providers/store/store';
import { Store } from '../../models/store';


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
  orders: Array<Order> = [];
  filteredOrderListPend: Array<Order> = [];
  filteredOrderListPrep: Array<Order> = [];
  filteredOrderListServ: Array<Order> = [];
  filteredOrderListCanc: Array<Order> = [];
  filteredOrderListCancTA: Array<Order> = [];
  filteredOrderListAcept: Array<Order> = [];
  filteredOrderListServTA: Array<Order> = [];
  filteredOrderListPron: Array<Order> = [];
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
  badgeTa: number = 0;
  badgeTo: number = 0;
  badgeBook: number = 0;
  pinMenu: boolean;
  orderSubscription:Subscription;
  dragulaSubscription:Subscription;
  store: Store;

  constructor(public nav: NavController, public modalCtrl: ModalController, public navParams: NavParams,
    public orderProvider: OrderProvider, private dragulaService: DragulaService, public tableOpeningProvider: TableMovementsProvider,
    public notificationBadgesProvider: NotificationBadgesProvider, public events: Events,
    public settingProvider: SettingProvider, public generalProvider: GeneralProvider,
    public menu: MenuController, public userProvider: UserProvider,
    private paymentProvider: PaymentProvider,public loadingCtrl: LoadingController, public logProvider: LogProvider, public storeProvider: StoreProvider) {    
    this.pinMenu = this.userProvider.getPinUnPin();
    this.events.subscribe("pinUnPin", value => {
      this.pinMenu = value;
    });
    this.taChange = false;
    this.store = this.storeProvider.getCurrent();    

    this.order = this.navParams.get('order');
    this.orderType = Enums.orderType.Mesa;
    this.closed = false;
    if (this.order) {
      this.viewOrder(this.order);
    }

    this.orderSubscription = this.orderProvider.getOrdersForDate(this.store).subscribe((orders: Order[]) => {
      this.orders = orders;        
      this.init();   
      console.log('FEDE orders', this.orders)
    });

    let noti = this.notificationBadgesProvider.getNotificationBadges();
    this.badgeBook = noti.orderBook;
    this.badgeTa = noti.orderTa;
    this.badgeTo = noti.orderTo;
  }

  ionViewWillLeave() {
    this.orderSubscription.unsubscribe();
    this.dragulaSubscription.unsubscribe();
    this.dragulaSubscription = null;
  }

  init() {        
    this.segmentChanged();
    let loader = null;
    this.dragulaSubscription = null;
    this.dragulaSubscription = this.dragulaService.dropModel().subscribe((value) => {
      this.resetBadge();
      loader = this.loadingCtrl.create({
        content: 'moviendo order...',
      });
      loader.present();
      this.generalProvider.getServerIncremental().then(inc => {
        let id = value.item.id;
        let userId = value.item.userId;
        this.emptyPrep = false;
        this.filteredOrderListPrep.length;
        if (value.target.id == "Prep") {
          this.orderProvider.updateStatus(id, Enums.orderStatus.Preparando, inc, userId);
          this.emptyPrep = false;
        }
        if (value.target.id == "Serv") {
          this.orderProvider.updateStatus(id, Enums.orderStatus.Servido, inc, userId);
          this.emptyServe = false;
          this.emptyPrep = value.source.children.length == 0;
        }
        if (value.target.id == "Canc") {
          this.orderProvider.updateStatus(id, Enums.orderStatus.Cancelado, inc, userId);
          this.emptyCanc = false;
          this.emptyPrep = value.source.children.length == 0;
        }
        if (value.target.id == "Pron") {
          this.orderProvider.updateStatus(id, Enums.orderStatus.Pronto, inc, userId);
          this.emptyPron = false;
          this.emptyPrep = value.source.children.length == 0;
        }
        if (value.target.id == "Acept") {
          this.orderProvider.updateStatus(id, Enums.orderStatus.Aceptado, inc, userId);
          this.emptyAcept = false;
          this.emptyPrep = value.source.children.length == 0;
        }
        if (value.target.id == "ServTA") {
          this.orderProvider.updateStatus(id, Enums.orderStatus.Servido, inc, userId);
          this.emptyServTA = false;
          this.emptyPrep = value.source.children.length == 0;
        }
        if (value.target.id == "CancTA") {
          this.paymentProvider.refundByOrder(value.item.tableOpeningId).then(res => {
            this.orderProvider.updateStatus(id, Enums.orderStatus.Cancelado, inc, userId);
            this.emptyCancTA = false;
            this.emptyPrep = value.source.children.length == 0;
          }).catch(error => {
            this.generalProvider.getServerIncremental().then(time =>{
              let errors = {
                error: error,
                date: time,
                userId:this.store.id,
                page:"OrderPage",
                function:"init L111",
                module:"adminApp"
              }
              this.logProvider.addError(
                errors
              )
                this.generalProvider.logErrors(errors).then(res =>{
                    return true;
                });
                this.generalProvider.sendErrorViaEmail(errors).then(res =>{
                  return true;
                });
              });
            swal('Error', 'No se puede cancelar, hubo un problema al realizar la devolución', 'warning');
          });
        }
        loader.dismiss();
      });
    });
    this.dragulaService.destroy("dragAndDropLists");
    this.dragulaGroup = this.dragulaService.createGroup('dragAndDropLists', {
      revertOnSpill: true,

      accepts: (el, target, source, sibling) => {   
        // To avoid dragging from right to left container
        let fixedStates = [ "Canc", "CancTA", "Serv", "ServTA" ];
        return (
          fixedStates.indexOf(source.id) == -1
          && !(source.id == "Pron" && target.id == "Acept") 
          && !(source.id == "Pron" && target.id == "CancTA") 
          && !(source.id == "Pron" && this.emptyPron) 
          && !(source.id == "Prep" && this.emptyPrep) 
          && !(source.id == "Acept" && this.emptyAcept)
        );
      }

    });

    this.events.subscribe("orderTaUpdate", res => {
      this.badgeTa = res;
    });
    this.events.subscribe("orderToUpdate", res => {
      this.badgeTo = res;
    });
    this.events.subscribe("orderBookUpdate", res => {
      this.badgeBook = res;
    });
    this.settingProvider.checkBillingPermission(mercadoPago.store_id);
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
    let orderType = Enums.orderType.TakeAway;
    this.filteredOrderListPend = this.filterColumns(Enums.orderStatus.Pendiente, orderType, true);    
    this.filteredOrderListPrep = this.filterColumns(Enums.orderStatus.Aceptado, orderType, true);    
    this.filteredOrderListPron = this.filterColumns(Enums.orderStatus.Pronto, orderType, true);    
    this.filteredOrderListAcept = this.filterColumns(Enums.orderStatus.Aceptado, orderType, true);    
    this.filteredOrderListServTA = this.filterColumns(Enums.orderStatus.Servido, orderType, true);    
    this.filteredOrderListCancTA = this.filterColumns(Enums.orderStatus.Cancelado, orderType, true);
  }
  generateSortedOrderListsResto() {
    let orderType = Enums.orderType.Mesa;
    this.filteredOrderListPend = this.filterColumns(Enums.orderStatus.Pendiente, orderType);
    this.filteredOrderListPrep = this.filterColumns(Enums.orderStatus.Preparando, orderType);
    this.filteredOrderListServ = this.filterColumns(Enums.orderStatus.Servido, orderType);
    this.filteredOrderListCanc = this.filterColumns(Enums.orderStatus.Cancelado, orderType);
  }
  generateSortedOrderListsBookings() {
    let orderType = Enums.orderType.Reserva;
    this.filteredOrderListPend = this.filterColumns(Enums.orderStatus.Pendiente, orderType, true);
    this.filteredOrderListPrep = this.filterColumns(Enums.orderStatus.Preparando, orderType, true);
    this.filteredOrderListServ = this.filterColumns(Enums.orderStatus.Servido, orderType);
    this.filteredOrderListCanc = this.filterColumns(Enums.orderStatus.Cancelado, orderType);
  }

  filterColumns(status: Enums.orderStatus, type: Enums.orderType, sort?: boolean) {
    let column = this.orders.filter((order) => {
      return (order.status == status && order.orderType == type);
    });
    if (sort) { this.orderByTakeAwayHour(column); }      
    return column;
  }

  orderByTakeAwayHour(list) {
    list.sort(function(a, b) {
      if (a.takeAwayHour < b.takeAwayHour) { return -1; }
      if (a.takeAwayHour > b.takeAwayHour) { return 1; }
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
}
