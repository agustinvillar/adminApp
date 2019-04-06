import { Component } from '@angular/core';
import { NavController, ModalController,NavParams } from 'ionic-angular';
import { ModalOrderPage } from "../modal-order/modal-order";
import { OrderProvider } from "../../providers/order/order";
import { Order } from "../../models/order";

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

  constructor(public nav: NavController,  public modalCtrl: ModalController, public navParams: NavParams,public orderProvider: OrderProvider) {

    this.order = this.navParams.get('order');
    console.log("vengo de actividad y mi orden id es ",this.order );
    if(this.order){
        this.viewOrder(this.order);
    }
    orderProvider.all().subscribe(orders => {
      this.orders = orders;
      this.filteredOrderList = orders;
    });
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
      this.filteredOrderList = this.orders.filter((order) => {
        return (order.address != "Take Away");
      });
    }

    if (this.orderType == "Take Away")
      {
        this.filteredOrderList = this.orders.filter((order) => {
          return (order.isBooking == undefined && order.address == "Take Away");
        });
      }

    if (this.orderType == "Reservas")
      {
        this.filteredOrderList = this.orders.filter((order) => {
          return (order.isBooking == true);
        });
      }
    }

    generateSortedOrderLists(){
      this.filteredOrderListPend = this.filteredOrderList.filter((order) => {
        return (order.status = "pendiente");
      });
      this.filteredOrderListPrep = this.filteredOrderList.filter((order) => {
        return (order.status = "preparando");
      });
      this.filteredOrderListServ = this.filteredOrderList.filter((order) => {
        return (order.status = "servido");
      });
      this.filteredOrderListCanc = this.filteredOrderList.filter((order) => {
        return (order.status = "cancelado");
      });
    }
}
