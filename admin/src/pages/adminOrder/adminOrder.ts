import { Component } from '@angular/core';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  Validators,
} from '@angular/forms';
import { MatTableDataSource } from '@angular/material';
import { IonicPage, ModalController, NavController } from 'ionic-angular';
import { Subscription } from 'rxjs';
import Swal from 'sweetalert2';
import { AdminOrderType } from '../../app/enums';
import { AdminOrder } from '../../models/adminOrder';
import { DeliveryBike } from '../../models/deliveryBike';
import { Store } from '../../models/store';
import { AdminOrdersProvider } from '../../providers/adminOrders/adminOrders';
import { AdminPaymentsProvider } from '../../providers/adminOrders/adminPayments';
import { CommonCodeProvider } from '../../providers/common-code/common-code';
import { LoadingProvider } from '../../providers/loading/loading';
import { LogProvider } from '../../providers/log/log';
import { ADMIN_PAGES } from '../../providers/pages';
import { StoreProvider } from '../../providers/store/store';
import { UserProvider } from '../../providers/user/user';

@IonicPage()
@Component({
  selector: 'page-adminOrder',
  templateUrl: 'adminOrder.html',
})
export class AdminOrderPage {
  subscriptions: Subscription[] = [];
  segments = AdminOrderType;
  currentSegment: AdminOrderType = AdminOrderType.TAKE_AWAY;
  adminForm: FormGroup;
  allOrders: AdminOrder[];
  ordersToShow: AdminOrder[];
  searchingOrders: boolean = false;
  deliveryColumns = [
    'orderNumber',
    'date',
    'hour',
    'delivery',
    'phone',
    'address',
    'status',
    'total',
  ];
  takeAwayColumns = [
    'orderNumber',
    'date',
    'hour',
    'phone',
    'address',
    'status',
    'total',
  ];
  dataSource: MatTableDataSource<AdminOrder>;
  displayedColumns: string[] = this.takeAwayColumns;

  address: string = '';
  phone: string = '';
  allBikes: Array<DeliveryBike>;
  store: Store;

  constructor(
    public formBuilder: FormBuilder,
    public nav: NavController,
    public modalCtrl: ModalController,
    private adminOrdersProvider: AdminOrdersProvider,
    public loadingProvider: LoadingProvider,
    private logProvider: LogProvider,
    private commonCodeProvider: CommonCodeProvider,
    private userProvider: UserProvider,
    private adminPaymentProvider: AdminPaymentsProvider,
    private storeProvider: StoreProvider
  ) {
    const alphaNumericRegEx = this.commonCodeProvider.alphaNumericRegEx();
    this.adminForm = formBuilder.group({
      address: new FormControl(
        this.address,
        Validators.compose([Validators.pattern(alphaNumericRegEx)])
      ),
      phone: new FormControl(
        this.phone,
        Validators.compose([Validators.pattern('^[0-9]+$')])
      ),
    });
    this.store = this.storeProvider.getCurrent();
    this.adminOrdersProvider.initOrderListeners();
  }

  ionViewWillEnter() {
    const ordersSub = this.adminOrdersProvider.adminOrdersSubject.subscribe(
      async (orders) => {
        this.allOrders = orders;
        this.allOrders.length ? this.getOrders() : (this.ordersToShow = []);
      }
    );
    const bikesSub = this.userProvider.getDeliveryBikes().subscribe((res) => {
      this.allBikes = res;
      this.filterAdminOrders();
    });
    this.subscriptions = [ordersSub, bikesSub];
  }

  add() {
    this.nav.push(ADMIN_PAGES.ADMIN_ORDER_ADD_PAGE, {
      type: this.currentSegment,
    });
  }

  view(order: AdminOrder) {
    const modal = this.modalCtrl.create(
      ADMIN_PAGES.MODAL_ADMIN_ORDER_DETAIL_PAGE,
      { order: order }
    );
    modal.present();
    modal.onDidDismiss((data) => {
      if (data) {
        if (data.filter) this.getOrders();
        else if (data.edit)
          this.nav.push(ADMIN_PAGES.ADMIN_ORDER_ADD_PAGE, { order: order });
      }
    });
  }

  async getOrders() {
    this.loadingProvider.present('Cargando órdenes...');
    this.assignColumns();
    this.ordersToShow = this.allOrders;
    if (this.searchingOrders) await this.searchOrders();
    this.filterAdminOrders();
    this.loadingProvider.dismiss();
  }

  assignColumns() {
    this.displayedColumns =
      this.currentSegment == this.segments.DELIVERY
        ? this.deliveryColumns
        : this.takeAwayColumns;
  }

  searchOrders() {
    if (this.phone) {
      this.ordersToShow = this.ordersToShow.filter((order: AdminOrder) =>
        order.adminCustomer.phone.toString().includes(this.phone.toString())
      );
    }
    if (this.address) {
      this.ordersToShow = this.ordersToShow.filter((order: AdminOrder) =>
        order.adminCustomer.address.includes(
          this.commonCodeProvider.normalizeString(this.address)
        )
      );
    }
  }

  filterAdminOrders() {
    const orders = this.ordersToShow
      .filter((order: AdminOrder) => {
        return order.type === this.currentSegment;
      })
      .sort(
        (a, b) => +(a.orderDate < b.orderDate) || -(a.orderDate > b.orderDate)
      );

    if (this.currentSegment == AdminOrderType.DELIVERY) {
      for (let order of this.ordersToShow) {
        if (order.delivery && this.allBikes) {
          order.delivery = this.allBikes.find((b) => {
            return b.identification == order.delivery.identification;
          });
        }
      }
    }
    this.assignColumns();
    this.dataSource = new MatTableDataSource(orders);
    console.log(this.dataSource)
  }

  validateForm() {
    let controls = this.adminForm.controls;
    if (!this.adminForm.valid) {
      if (!controls.phone.valid)
        throw { msg: 'Teléfono no válido', dontLog: true };
      else if (!controls.address.valid)
        throw { msg: 'Dirección no válida', dontLog: true };
    }
    this.phone = controls.phone.value;
    this.address = controls.address.value;
  }

  async search() {
    try {
      this.validateForm();
      this.searchingOrders = Boolean(this.phone || this.address);
      this.getOrders();
    } catch (e) {
      if (e.dontLog) return this.errorSwal(e.msg);
      this.errorSwal(e);
      this.logProvider.logAdminError('AdminOrderPage', 'search S241', e);
    }
    this.loadingProvider.dismiss();
  }

  errorSwal(error: string) {
    return Swal({
      type: 'error',
      title: 'Error',
      text: error,
    });
  }

  ionViewWillLeave() {
    this.subscriptions.forEach((sub) => sub.unsubscribe());
  }

  stopPropagation(event) {
    event.stopPropagation();
  }

  async saveDelivery(element: AdminOrder) {
    this.loadingProvider.present('asignando delivery...');
    try {
      if (element.payment) {
        await this.adminPaymentProvider.transactionCreateDeliveryDebt(
          element.payment,
          element.delivery
        );
      }
      await this.adminOrdersProvider.updateDelivery(element);
    } catch (err) {
      this.commonCodeProvider.showErrorMsg(err);
    } finally {
      await this.loadingProvider.dismiss();
    }
  }
}
