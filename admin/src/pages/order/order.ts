import { Component } from '@angular/core';
import { NavController, ModalController,NavParams } from 'ionic-angular';
import { ModalOrderPage } from "../modal-order/modal-order";
import { OrderProvider } from "../../providers/order/order";
import { NotificationBadgesProvider } from "../../providers/notificationBadges/notificationBadges";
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
  order:Order;

  constructor(public nav: NavController,  public modalCtrl: ModalController, public navParams: NavParams,public orderProvider: OrderProvider
  , public notificationBadgesProvider: NotificationBadgesProvider) {
    notificationBadgesProvider.removeOrders();
    this.order = this.navParams.get('order');

    if(this.order){
        this.viewOrder(this.order);
    }
    orderProvider.all().subscribe(orders => {
      this.orders = orders;
    });
  }

  // show order modal
  viewOrder(order) {
    let modal = this.modalCtrl.create(ModalOrderPage, {order: order});
    modal.present();
  }
}
