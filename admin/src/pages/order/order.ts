import { Component } from '@angular/core';
import { NavController, ModalController,NavParams, Events } from 'ionic-angular';
import { ModalOrderPage } from "../modal-order/modal-order";
import { OrderProvider } from "../../providers/order/order";
import { Order } from "../../models/order";
import { DragulaService, Group } from 'ng2-dragula';
import { TableMovementsProvider } from '../../providers/tableMovements/tableMovements';
import dragula from 'dragula';
import { identifierModuleUrl } from '@angular/compiler';
import moment from 'moment';
import { NotificationBadges } from '../../models/notificationBadges';
import { NotificationBadgesProvider } from '../../providers/notificationBadges/notificationBadges';
import { THIS_EXPR } from '@angular/compiler/src/output/output_ast';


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
  emptyPrep:boolean;
  emptyServe:boolean;
  emptyCanc:boolean;
  order:Order;
  orderType: string;
  orderStatus: ["pendiente","preparando","servido","cancelado"];
  closed: boolean;
  dragulaGroup: Group;
  badgeTa: number = 0;
  badgeTo: number = 0;
  badgeBook: number = 0;

  constructor(public nav: NavController,  public modalCtrl: ModalController, public navParams: NavParams,
    public orderProvider: OrderProvider, private dragulaService: DragulaService,
    public tableOpeningProvider: TableMovementsProvider, public notificationBadgesProvider: NotificationBadgesProvider, public events: Events) {
      this.filteredOrderListPend  = new Array<Order>();
      this.filteredOrderListPrep  =new Array<Order>();
      this. filteredOrderListServ  =new Array<Order>();
      this.filteredOrderListCanc  =new Array<Order>();
    this.order = this.navParams.get('order');
    this.orderType = "Mesas";
    this.closed=false;
    if(this.order){
        this.viewOrder(this.order);
    }


    
    this.badgeBook = this.notificationBadgesProvider.getOrderBook();
    this.badgeTa =  this.notificationBadgesProvider.getOrderTa();;
    this.badgeTo =  this.notificationBadgesProvider.getOrderTo();
    this.orders = orderProvider.getOrdersMemory();
    this.generateSortedOrderListsResto();
    this.subscribeToUpdated();
    this.emptyPrep = this.filteredOrderListPrep.length == 0;
    this.emptyServe = this.filteredOrderListServ.length == 0;
    this.emptyCanc = this.filteredOrderListCanc.length == 0;

    
      dragulaService.dropModel().subscribe((value) => {
        let id = value.item.id;
        this.emptyPrep = false;
        let prepLength = this.filteredOrderListPrep.length ;
          if(value.target.id == "Prep"){
            this.orderProvider.updateStatus(id, 'preparando');
            this.emptyPrep = false;
          }
          if(value.target.id == "Serv"){
            
                this.orderProvider.updateStatus(id, 'servido');
                this.emptyServe = false;
                this.emptyPrep = value.source.children.length == 0;
              
          }
          if(value.target.id == "Canc"){
            this.orderProvider.updateStatus(id, 'cancelado');
            this.emptyCanc = false;
            this.emptyPrep = value.source.children.length == 0;
          }
      });
      this.dragulaService.destroy("dragAndDropLists");
      this.dragulaGroup = dragulaService.createGroup('dragAndDropLists', {
        revertOnSpill: true,
          
          
        accepts: (el, target, source, sibling) => {
            // To avoid dragging from right to left container
           return(source.id != "Canc" && source.id != "Serv" && target.id != "Pend" && !(source.id == "Prep" && this.emptyPrep));
          }
          
       });
  }

  subscribeToUpdated(){
    this.orderProvider.subscribeToLastUpdated().subscribe( res => {
      let myOrder = res[0];
      let today = moment();
      today.set({hour:0,minute:0,second:0,millisecond:0});
      let tomorrow = moment().add(1, "days");
      console.log("today",today);
      console.log("tomorrow",tomorrow);
      console.log("the date",  moment(myOrder.orderDate))
      console.log("mayor a today?", moment(myOrder.orderDate)>=today);
      console.log("menor que tomorrow?", moment(myOrder.orderDate)<tomorrow);
      console.log("boolean"+today+" manana "+tomorrow+" orderDate "+myOrder.orderDate);
      
      if(myOrder.orderNumber && moment(myOrder.orderDate)>=today){
        this.orders = this.orderProvider.getOrdersMemory();
        this.orders = this.orders.filter((order) => {
          return order.orderNumber != myOrder.orderNumber;
      });
      console.log("myOrder", myOrder);
      if(myOrder.address != "Take Away"){
          this.badgeTo++;
          this.notificationBadgesProvider.addOrderTo();
        }else if(!myOrder.isBooking){
          this.badgeTa++;
          this.notificationBadgesProvider.addOrderTa();
        }else{
          if(myOrder.orderDate == myOrder.madeAt){
            this.badgeBook++;
            this.notificationBadgesProvider.addOrderbook();
          }
        }
        this.orders.push (myOrder);
        this.orderProvider.setOrdersMemory(this.orders);
        this.segmentChanged();
        this.emptyPrep = this.filteredOrderListPrep.length == 0;
      }
  });
}


  setClosedVariable(){
    if(this.order.tableOpeningId && this.order.takeAwayHour=="Resto"){
      this.tableOpeningProvider.getIfTableOpeningFromOrder(this.order.tableOpeningId).take(1).subscribe(tOpening => {
          this.closed = tOpening.closed;
      });
    }
  }

  // show order modal
  viewOrder(order) {
    let modal = this.modalCtrl.create(ModalOrderPage, {order: order});
    modal.present();
  }

  segmentChanged() {
    if (this.orderType == "Mesas"){
      this.badgeTo = 0;
      this.generateSortedOrderListsResto();
      this.notificationBadgesProvider.resetOrderTo();
    }

    if (this.orderType == "Take Away")
      {
        this.badgeTa = 0;
        this.generateSortedOrderListsTakeAway();
        this.notificationBadgesProvider.resetOrderTa();
      }

    if (this.orderType == "Reservas")
      {
        this.badgeBook = 0;
        this.generateSortedOrderListsBookings();
        this.notificationBadgesProvider.resetOrderBookings();
      }
      this.emptyPrep = this.filteredOrderListPrep.length == 0;
      this.emptyServe = this.filteredOrderListServ.length == 0;
      this.emptyCanc = this.filteredOrderListCanc.length == 0;
    }
    generateSortedOrderListsTakeAway(){
      this.filteredOrderListPend = this.orders.filter((order) => {
        return (order.status == "pendiente" && order.isBooking == false && order.address == "Take Away");
      });
      this.orderByTakeAwayHour(this.filteredOrderListPend);
      this.filteredOrderListPrep =this.orders.filter((order) => {
        return (order.status == "preparando" && order.isBooking == false && order.address == "Take Away");
      });
      this.orderByTakeAwayHour(this.filteredOrderListPrep);
      this.filteredOrderListServ = this.orders.filter((order) => {
        return (order.status == "servido" && order.isBooking == false && order.address == "Take Away");
      });
      this.filteredOrderListCanc = this.orders.filter((order) => {
        return (order.status == "cancelado" && order.isBooking == false && order.address == "Take Away");
      });
    }
    generateSortedOrderListsResto(){
      this.filteredOrderListPend = this.orders.filter((order) => {
        return (order.status == "pendiente" && order.address != "Take Away");
      });
    
      this.filteredOrderListPrep =this.orders.filter((order) => {
        return (order.status == "preparando" && order.address != "Take Away");
      });
     
      this.filteredOrderListServ = this.orders.filter((order) => {
        return (order.status == "servido" && order.address != "Take Away");
      });
      this.filteredOrderListCanc = this.orders.filter((order) => {
        return (order.status == "cancelado" && order.address != "Take Away");
      });
    }
    generateSortedOrderListsBookings(){
      this.filteredOrderListPend = this.orders.filter((order) => {
        return (order.status == "pendiente" && order.isBooking == true);
      });
      this.orderByTakeAwayHour(this.filteredOrderListPend);
      this.filteredOrderListPrep =this.orders.filter((order) => {
        return (order.status == "preparando" && order.isBooking == true);
      });
      this.orderByTakeAwayHour(this.filteredOrderListPrep);
      this.filteredOrderListServ = this.orders.filter((order) => {
        return (order.status == "servido" && order.isBooking == true);
      });
      this.filteredOrderListCanc = this.orders.filter((order) => {
        return (order.status == "cancelado" && order.isBooking == true);
      });
    }

    orderByTakeAwayHour(list){
     list.sort(function(a, b) {
        if(a.takeAwayHour < b.takeAwayHour){
          return -1;
        }
        if(a.takeAwayHour > b.takeAwayHour){
          return 1;
        }
        return 0;
      });
    }
}
