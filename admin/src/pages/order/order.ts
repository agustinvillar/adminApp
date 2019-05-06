import { Component } from '@angular/core';
import { NavController, ModalController,NavParams } from 'ionic-angular';
import { ModalOrderPage } from "../modal-order/modal-order";
import { OrderProvider } from "../../providers/order/order";
import { Order } from "../../models/order";
import { DragulaService } from 'ng2-dragula';
import { TableMovementsProvider } from '../../providers/tableMovements/tableMovements';
import dragula from 'dragula';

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
  filteredOrderList: Array<Order>;
  filteredOrderListPend: Array<Order>;
  filteredOrderListPrep: Array<Order>;
  filteredOrderListServ: Array<Order>;
  filteredOrderListCanc: Array<Order>;
  order:Order;
  orderType: string;
  orderStatus: ["pendiente","preparando","servido","cancelado"];
  closed: boolean;

  constructor(public nav: NavController,  public modalCtrl: ModalController, public navParams: NavParams,
    public orderProvider: OrderProvider, private dragulaService: DragulaService,public tableOpeningProvider: TableMovementsProvider) {

    this.order = this.navParams.get('order');
    this.orderType = "Mesas";
    this.closed=false;
    console.log("vengo de actividad y mi orden id es ",this.order );
    if(this.order){
        this.viewOrder(this.order);
    }
    orderProvider.all().subscribe(orders => {
      console.log("hello");
      this.orders = orders;
      this.filteredOrderList = orders;
      this.generateSortedOrderLists();
    });



      dragulaService.dropModel().subscribe((value) => {
        if(value.target.id == "Prep"){
          this.orderProvider.updateStatus(value.item.id, 'preparando');
        }
          if(value.target.id == "Serv"){
            this.orderProvider.updateStatus(value.item.id, 'servido');
          }
          if(value.target.id == "Canc"){
            this.orderProvider.updateStatus(value.item.id, 'cancelado');
          }
      });

      dragulaService.createGroup('dragAndDropLists', {
        revertOnSpill: true,
          
          
        accepts: (el, target, source, sibling) => {
            // To avoid dragging from right to left container
           return(source.id != "Canc" && source.id != "Serv" && target.id != "Pend");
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
    this.filteredOrderList = this.orders;
    console.log('Segment changed', this.orderType);
    if (this.orderType == "Mesas"){
      this.generateSortedOrderListsResto();
    }

    if (this.orderType == "Take Away")
      {
        this.generateSortedOrderListsTakeAway();
      }

    if (this.orderType == "Reservas")
      {
        this.generateSortedOrderListsBookings();
      }
    }


    generateSortedOrderLists(){
      this.filteredOrderListPend = this.orders.filter((order) => {
        return (order.status == "pendiente");
      });
      this.filteredOrderListPrep =this.orders.filter((order) => {
        return (order.status == "preparando");
      });
      this.filteredOrderListServ = this.orders.filter((order) => {
        return (order.status == "servido");
      });
      this.filteredOrderListCanc = this.orders.filter((order) => {
        return (order.status == "cancelado");
      });
    }

    generateSortedOrderListsTakeAway(){
      this.filteredOrderListPend = this.orders.filter((order) => {
        return (order.status == "pendiente" && order.isBooking == undefined && order.address == "Take Away");
      });
      this.filteredOrderListPrep =this.orders.filter((order) => {
        return (order.status == "preparando" && order.isBooking == undefined && order.address == "Take Away");
      });
      this.filteredOrderListServ = this.orders.filter((order) => {
        return (order.status == "servido" && order.isBooking == undefined && order.address == "Take Away");
      });
      this.filteredOrderListCanc = this.orders.filter((order) => {
        return (order.status == "cancelado" && order.isBooking == undefined && order.address == "Take Away");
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
      this.filteredOrderListPrep =this.orders.filter((order) => {
        return (order.status == "preparando" && order.isBooking == true);
      });
      this.filteredOrderListServ = this.orders.filter((order) => {
        return (order.status == "servido" && order.isBooking == true);
      });
      this.filteredOrderListCanc = this.orders.filter((order) => {
        return (order.status == "cancelado" && order.isBooking == true);
      });
    }
}
