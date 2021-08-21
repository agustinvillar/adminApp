import { Component, ViewChild } from '@angular/core';
import { IonicPage, Navbar, NavController, NavParams } from 'ionic-angular';
import moment from 'moment';
import { Subscription } from 'rxjs';
import Swal from 'sweetalert2';
import { AdminOrderType } from '../../app/enums';
import { AdminCustomer } from '../../models/adminCustomer';
import { AdminOrder } from '../../models/adminOrder';
import { CartItem } from '../../models/cart-item';
import { DeliveryBike } from '../../models/deliveryBike';
import { Store } from '../../models/store';
import { AdminOrdersProvider } from '../../providers/adminOrders/adminOrders';
import { LoadingProvider } from '../../providers/loading/loading';
import { LogProvider } from '../../providers/log/log';
import { StoreProvider } from '../../providers/store/store';
import { UserProvider } from '../../providers/user/user';

@IonicPage()
@Component({
  selector: 'page-adminorderadd',
  templateUrl: 'adminOrderAdd.html',
})
export class AdminOrderAddPage {
  @ViewChild(Navbar) navBar: Navbar;

  adminCustomer: AdminCustomer;
  adminOrderTypes = AdminOrderType;
  orderChanges: boolean = false;
  date: Date;
  hour: string;
  minDate: Date;
  maxDate: Date;
  order: AdminOrder;
  store: Store;
  total: number;
  type: AdminOrderType.TAKE_AWAY | AdminOrderType.DELIVERY;
  items: CartItem[] = [];
  tryAgain: boolean = false;
  bikes: Array<DeliveryBike>;
  delivery: DeliveryBike;
  subscription: Subscription;

  constructor(
    private navParams: NavParams,
    public nav: NavController,
    private storeProvider: StoreProvider,
    private adminOrdersProvider: AdminOrdersProvider,
    private logProvider: LogProvider,
    private loadingProvider: LoadingProvider,
    private userProvider: UserProvider
  ) {
    this.store = this.storeProvider.getCurrent();
    this.subscription = this.userProvider
      .getDeliveryBikes()
      .subscribe((res) => {
        this.bikes = res;
      });
    this.initDates();

    this.type = this.navParams.get('type');
    this.order = this.navParams.get('order');
    if (this.order) this.initOrderData();
  }

  async ionViewCanLeave(): Promise<boolean> {
    if (!this.orderChanges) return true;

    const swal = await Swal({
      type: 'warning',
      title: '¡Atención!',
      text: 'Si regresa los cambios no se guardarán.',
      showCancelButton: true,
      confirmButtonText: 'Confirmar',
      cancelButtonText: 'Cancelar',
    });
    Swal.close();
    return swal.value ? true : false;
  }

  initDates() {
    this.date = new Date();
    const currentDate = this.date.getDate();
    const currentMonth = this.date.getMonth();
    const currentYear = this.date.getFullYear();

    this.minDate = new Date(currentYear, currentMonth - 1, currentDate);
    this.maxDate = new Date(currentYear + 1, currentMonth, currentDate);
  }

  initOrderData() {
    const date = new Date(this.order.orderDate);
    this.date = date;

    const hour = ('0' + date.getHours()).slice(-2);
    const minutes = ('0' + date.getMinutes()).slice(-2);
    this.hour = `${hour}:${minutes}`;

    this.adminCustomer = this.order.adminCustomer;
    this.type = this.order.type as
      | AdminOrderType.TAKE_AWAY
      | AdminOrderType.DELIVERY;
    this.items = this.order.items;
  }

  setOrderData() {
    if (!this.order) this.order = {} as AdminOrder;
    const date = moment(this.date).format('YYYY-MM-DD');
    if (this.delivery) this.order.delivery = this.delivery;
    this.order.orderDate = `${date} ${this.hour}`;
    this.order.adminCustomer = this.adminCustomer || null;
    this.order.type = this.type;
    this.order.items = this.items;
    this.order.subTotal = this.total;
    this.order.total = this.total;
  }

  setCustomer(adminCustomer: AdminCustomer) {
    this.adminCustomer = adminCustomer;
    this.setChanges();
  }

  setHour(hour: string) {
    this.hour = hour;
    this.setChanges();
  }

  setChanges() {
    this.orderChanges = true;
  }

  validateOrder() {
    if (this.type === this.adminOrderTypes.DELIVERY && !this.adminCustomer) {
      throw { msg: 'Ingrese un cliente', dontLog: true };
    }
    if (!this.type) throw { msg: 'Ingrese el tipo de orden', dontLog: true };
    if (!this.date) throw { msg: 'Ingrese la fecha', dontLog: true };
    if (!this.hour) throw { msg: 'Ingrese la hora', dontLog: true };
    if (!this.items.length) {
      throw { msg: 'La orden no tiene productos', dontLog: true };
    }
  }

  cartConfirmed(data: { items: CartItem[]; total: number }) {
    this.items = data.items;
    this.total = data.total;
    this.submit();
  }

  cartModified(cartChanges: boolean) {
    if (cartChanges) this.setChanges();
  }

  async submit() {
    try {
      this.validateOrder();
      this.setOrderData();

      this.loadingProvider.present('Guardando orden...');
      if (this.store.currentCashRegister) {
        this.order.cashRegisterGlobal = this.store.currentCashRegister.id;
      }

      this.order.id
        ? await this.adminOrdersProvider.updateOrder(this.order)
        : await this.adminOrdersProvider.addOrder(this.order);

      this.loadingProvider.dismiss();
      Swal({ type: 'success', title: '¡Orden guardada!' });
      this.orderChanges = false;
      this.nav.pop();
      this.tryAgain = false;
    } catch (e) {
      this.tryAgain = true;
      if (e.dontLog) return this.errorSwal(e.msg);
      this.errorSwal(e);
      this.logProvider.logAdminError('AdminOrderAddPage', 'submit S762', e);
    }
  }

  errorSwal(error: string) {
    return Swal({
      type: 'error',
      title: 'Error',
      text: error,
    });
  }

  ionViewDidLeave() {
    if (this.subscription) this.subscription.unsubscribe();
  }
}
