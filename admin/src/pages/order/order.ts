import { PaymentProvider } from './../../providers/payment/payment';
import { SettingProvider } from '../../providers/setting/setting';
import { Component } from '@angular/core';
import { ModalController, NavParams, Events, MenuController, Loading, LoadingController } from 'ionic-angular';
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
import { AngularFirestore } from 'angularfire2/firestore';
import { TakeAwayOpening } from '../../models/takeAwayOpening';
import { TableOpening } from '../../models/tableOpening';
import { Bookings } from '../../models/bookings';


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
  cancelMotive: string;
  badgeTa: number = 0;
  badgeTo: number = 0;
  badgeBook: number = 0;
  pinMenu: boolean;
  subscriptionArray: Array<Subscription> = [];
  orderSubscription:Subscription;
  badgesSubscription:Subscription;
  dragulaSubscription:Subscription;
  takeAway: any = [];
  tableOp: any = [];
  book: any = [];
  store: Store;
  takeAwayOpening: Array<TakeAwayOpening>;
  tableOpening: Array<TableOpening>;
  booking: Array<Bookings>;
  constructor(public modalCtrl: ModalController, public navParams: NavParams, private dragulaService: DragulaService, 
    public orderProvider: OrderProvider, public tableOpeningProvider: TableMovementsProvider, public events: Events,
    public notificationBadgesProvider: NotificationBadgesProvider, public settingProvider: SettingProvider, 
    public generalProvider: GeneralProvider, public menu: MenuController, public userProvider: UserProvider,
    private paymentProvider: PaymentProvider,public loadingCtrl: LoadingController, public logProvider: LogProvider, 
    public storeProvider: StoreProvider, public afs: AngularFirestore) {    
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

    this.badgesSubscription = this.notificationBadgesProvider.badgesSubject.subscribe(badges => {
      this.badgeBook = badges.orderBook;
      this.badgeTa = badges.orderTa;
      this.badgeTo = badges.orderTo;
    });
    this.subscriptionArray.push(this.badgesSubscription);
    
    this.orderSubscription = this.orderProvider.ordersSubject.subscribe(orders => {
      this.orders = orders;    
      this.segmentChanged();
    });
    this.subscriptionArray.push(this.orderSubscription);

    this.initDragula();       
    this.settingProvider.checkBillingPermission(mercadoPago.store_id);
  }

  getCurrentTA(tableOpeningId){
    return this.afs.collection<TakeAwayOpening>('takeAwayOpenings', ref=> ref.where('id', '==', tableOpeningId)).valueChanges();
  }

  getCurrentTO(id){
    return this.afs.collection<TableOpening>('tableOpenings', ref => ref.where('id', '==', id)).valueChanges();
  }

  getCurrentBO(bookingNumber){
    return this.afs.collection<Bookings>('bookings', ref => ref.where('bookingNumber', '==', bookingNumber)).valueChanges();
  }

  initDragula() {      
    let loader = null;
    this.dragulaSubscription = this.dragulaService.dropModel().subscribe((value) => {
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
          this.orderProvider.updateStatus(id, Enums.orderStatus.Preparando, inc, userId);
          this.emptyPrep = false;
        }
        if (value.target.id == "Serv") {
          this.orderProvider.updateStatus(id, Enums.orderStatus.Servido, inc, userId);
          this.emptyServe = false;
          this.emptyPrep = value.source.children.length == 0;
        }
        if (value.target.id == "Canc") {
          swal({
            title:'Ingrese un motivo para la cancelación',
            input:'textarea',
            allowEnterKey: false,
            allowEscapeKey: false,
            inputAttributes:{
              maxLength: '100'
            },
            inputValidator: (value) =>{
              if(!value){
                return 'Debe ingresar un motivo'
              }
            }
          }).then(res =>{
            console.log('ressss', res);
            if(!res.dismiss){
              this.orderProvider.updateCancelMotive(id,res.value,inc,userId);
              this.orderProvider.updateStatus(id, Enums.orderStatus.Cancelado, inc, userId, res.value);
              this.emptyCanc = false;
              this.emptyPrep = value.source.children.length == 0;
            }
          })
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
            this.orderProvider.updateStatus(id, Enums.orderStatus.Pendiente, inc, userId);
            this.generalProvider.getServerIncremental().then(time => {
              let errors = {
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
        loader.dismiss();
      });
    });
    this.subscriptionArray.push(this.dragulaSubscription);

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
        break;
      }
      case "Take Away": {
        this.notificationBadgesProvider.resetBadge('orderTa');
        break;
      }
      case "Reservas": {
        this.notificationBadgesProvider.resetBadge('orderBook');
        break;
      }
    }
  }

  segmentChanged() {
    if (this.orders) {
      switch (this.orderType) {
        case "Mesas": {        
          this.taChange = false;
          this.generateSortedOrderListsResto();
          break;
        }
        case "Take Away": {        
          this.taChange = true;
          this.generateSortedOrderListsTakeAway();
          break;
        }
        case "Reservas": {        
          this.taChange = false;
          this.generateSortedOrderListsBookings();
          break;
        }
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
    for(let i=0; i<this.filteredOrderListPend.length; i++){
      this.getCurrentTA(this.filteredOrderListPend[i].tableOpeningId).subscribe(res =>{
        this.takeAwayOpening = res;
        this.takeAway.push({
          TableOpeningId: this.takeAwayOpening[0].id,
          Observations: this.takeAwayOpening[0].observations
        });
     });
   }
    this.filteredOrderListPrep = this.filterColumns(Enums.orderStatus.Aceptado, orderType, true);    
    this.filteredOrderListPron = this.filterColumns(Enums.orderStatus.Pronto, orderType, true);    
    this.filteredOrderListAcept = this.filterColumns(Enums.orderStatus.Aceptado, orderType, true);    
    this.filteredOrderListServTA = this.filterColumns(Enums.orderStatus.Servido, orderType, true);    
    this.filteredOrderListCancTA = this.filterColumns(Enums.orderStatus.Cancelado, orderType, true);
  }
  generateSortedOrderListsResto() {
    let orderType = Enums.orderType.Mesa;
    this.filteredOrderListPend = this.filterColumns(Enums.orderStatus.Pendiente, orderType);
    for(let i=0; i<this.filteredOrderListPend.length; i++){
      this.getCurrentTO(this.filteredOrderListPend[i].tableOpeningId).subscribe(res =>{
        this.tableOpening = res;
        this.tableOp.push({
          TableOpeningId: this.tableOpening[0].id,
          Observations: this.tableOpening[0].bookingObservations
        });
     });
   }
    this.filteredOrderListPrep = this.filterColumns(Enums.orderStatus.Preparando, orderType);
    this.filteredOrderListServ = this.filterColumns(Enums.orderStatus.Servido, orderType);
    this.filteredOrderListCanc = this.filterColumns(Enums.orderStatus.Cancelado, orderType);
  }
  generateSortedOrderListsBookings() {
    let orderType = Enums.orderType.Reserva;
    this.filteredOrderListPend = this.filterColumns(Enums.orderStatus.Pendiente, orderType, true);
    console.log('pendbook', this.filteredOrderListPend);
    for(let i=0; i<this.filteredOrderListPend.length; i++){
      let pendBook: any = this.filteredOrderListPend[i];
      this.getCurrentBO(pendBook.bookingId).subscribe(res =>{
        this.booking = res;
        console.log('boookkekekekek', this.booking);
        this.book.push({
          TableOpeningId: this.booking[0].bookingNumber ,
          Observations: this.booking[0].bookingObservations
        });
        console.log('book', this.book);
     });
   }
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

  ionViewWillLeave() {
    this.subscriptionArray.filter(sub => sub !== undefined).map(subs => subs.unsubscribe());
  }
}
