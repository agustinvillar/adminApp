import { Component } from '@angular/core';
import { Events, ModalController, NavParams } from 'ionic-angular';
import Swal from 'sweetalert2';

import { AdminCustomer } from '../../models/adminCustomer';
import { AdminOrder } from '../../models/adminOrder';
import { Store } from '../../models/store';
import { CartItem } from '../../models/cart-item';
import { ErrorLog } from '../../models/errorlog';

import { AdminOrderType } from '../../app/enums';
import { LogProvider } from '../../providers/log/log';
import { StoreProvider } from '../../providers/store/store';
import { ModalAddOrderPage } from '../modal-add-order/modal-add-order';

@Component({
  selector: 'page-adminorderadd',
  templateUrl: 'adminOrderAdd.html',
})
export class AdminOrderAddPage {
  adminCustomer: AdminCustomer;
  adminOrderTypes = AdminOrderType;
  cartChanges: boolean = false;
  date: Date;
  hour: string;
  minDate: Date;
  maxDate: Date;
  order: AdminOrder;
  store: Store;
  type: AdminOrderType.TAKE_AWAY | AdminOrderType.DELIVERY;
  items: CartItem[] = [];

  constructor (
    private storeProvider: StoreProvider, private logProvider: LogProvider, 
    private navParams: NavParams, private modalCtrl: ModalController, private events: Events
  ) {
    this.store = this.storeProvider.getCurrent();
    this.initDates();
    this.events.subscribe('submitAddOrder', () => this.submit());
    this.order = this.navParams.get('order');
    if (this.order) this.setOrderData();
  }

  initDates() {
    this.date = new Date();
    const currentDate = this.date.getDate();
    const currentMonth = this.date.getMonth();
    const currentYear = this.date.getFullYear();

    this.minDate = new Date(currentYear, currentMonth - 1, currentDate);
    this.maxDate = new Date(currentYear + 1, currentMonth, currentDate);
  }

  setOrderData() {
    this.adminCustomer = this.order.adminCustomer;
    const date = new Date(this.order.orderDate);
    this.date = date;
    this.hour = `${date.getHours()}:${date.getMinutes()}`;
    this.type = this.order.type as AdminOrderType.TAKE_AWAY | AdminOrderType.DELIVERY;
    this.items = this.order.items;
  }

  setCustomer(adminCustomer: AdminCustomer) {
    this.adminCustomer = adminCustomer;
  }
  setHour(hour: string) {
    this.hour = hour;
  }

  validateOrder() {
    if (!this.adminCustomer) throw { msg: 'Ingrese un cliente', dontLog: true };
    if (!this.type) throw { msg: 'Ingrese el tipo de orden', dontLog: true };
    if (!this.date) throw { msg: 'Ingrese la fecha', dontLog: true };
    if (!this.hour) throw { msg: 'Ingrese la hora', dontLog: true };
    if (!this.items.length) throw { msg: 'La orden no tiene productos', dontLog: true };
  }

  addOrder() {
    this.modalCtrl.create(ModalAddOrderPage, {}).present();
  }

  cartConfirmed(items: CartItem[]) {
    this.items = items;
    console.log(this.items)
  }
  cartModified(cartChanges: boolean) {
    this.cartChanges = cartChanges;
    console.log(this.cartChanges)
  }

  submit() {
    try {
      this.validateOrder();
    } catch (e) {
      if (e.dontLog) return this.errorSwal(e.msg);

      this.errorSwal(e);
      const error: ErrorLog = {
        error: JSON.stringify(e),
        extraData: this.store.id,
        page: "AdminOrderAddPage",
        function: "submit S762",
        module: "adminApp"
      }
      this.logProvider.addError(error);
      this.logProvider.logErrors(error);
      this.logProvider.sendErrorViaEmail(error);
    }
  }

  errorSwal(error: string) {
    return Swal({
      type: 'error',
      title: 'Error',
      text: error
    });
  }
}