import { Component } from '@angular/core';
import { IonicPage, ModalController, NavController } from 'ionic-angular';
import { MatTableDataSource } from '@angular/material';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';

import { AdminOrderType } from '../../app/enums';
import { AdminOrder } from '../../models/adminOrder';

import { AdminOrdersProvider } from '../../providers/adminOrders/adminOrders';
import { LoadingProvider } from '../../providers/loading/loading';
import { LogProvider } from '../../providers/log/log';

import { AdminOrderAddPage } from '../adminOrderAdd/adminOrderAdd';
import { AdminOrderDetailPage } from '../adminOrderDetail/AdminOrderDetail';
import Swal from 'sweetalert2';
import { Subscription } from 'rxjs';
import { CommonCodeProvider } from '../../providers/common-code/common-code';
import { ADMIN_PAGES } from '../../providers/pages';

@IonicPage()
@Component({
  selector: 'page-adminorder',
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
    'orderNumber', 'date', 'hour', 'delivery', 'phone', 'address', 'status', 'total'
  ];
  takeAwayColumns = [
    'orderNumber', 'date', 'hour', 'phone', 'address', 'status', 'total'
  ];
  dataSource: MatTableDataSource<AdminOrder>;
  displayedColumns: string[] = this.takeAwayColumns;

  address: string = '';
  phone: string = '';

  constructor(
    public formBuilder: FormBuilder, public nav: NavController, public modalCtrl: ModalController,
    private adminOrdersProvider: AdminOrdersProvider, public loadingProvider: LoadingProvider,
    private logProvider: LogProvider, private commonCodeProvider: CommonCodeProvider
  ) {
    const alphaNumericRegEx = this.commonCodeProvider.alphaNumericRegEx();
    this.adminForm = formBuilder.group({
      address: new FormControl(this.address, Validators.compose([Validators.pattern(alphaNumericRegEx)])),
      phone: new FormControl(this.phone, Validators.compose([Validators.pattern('^[0-9]+$')]))
    });

    this.adminOrdersProvider.initOrderListeners();
  }

  ionViewWillEnter() {
    const sub = this.adminOrdersProvider.adminOrdersSubject.subscribe(async orders => {
      this.allOrders = orders;
      this.allOrders.length ? this.getOrders() : this.ordersToShow = [];
    });
    this.subscriptions.push(sub);
  }

  add() {
    this.nav.push(AdminOrderAddPage);
  }

  view(order: AdminOrder) {
    const modal = this.modalCtrl.create(ADMIN_PAGES.MODAL_ADMIN_ORDER_DETAIL_PAGE, { order: order });
    modal.present();
    modal.onDidDismiss(data => {
      if (data) {
        if (data.filter) this.getOrders();
        else if (data.edit) this.nav.push(AdminOrderAddPage, { order: order });
      }
    });
  }

  async getOrders() {
    this.loadingProvider.present('Cargando órdenes...');
    if (this.currentSegment == this.segments.DELIVERY) this.displayedColumns = this.deliveryColumns
    else this.displayedColumns = this.takeAwayColumns;
    this.ordersToShow = this.allOrders;
    if (this.searchingOrders) await this.searchOrders();
    this.filterAdminOrders();
    this.loadingProvider.dismiss();
  }

  searchOrders() {
    if (this.phone) {
      this.ordersToShow = this.ordersToShow.filter((order: AdminOrder) =>
        order.adminCustomer.phone.toString().includes(this.phone.toString())
      );
    }
    if (this.address) {
      this.ordersToShow = this.ordersToShow.filter((order: AdminOrder) =>
        order.adminCustomer.address.includes(this.commonCodeProvider.normalizeString(this.address))
      );
    }
  }

  filterAdminOrders() {
    const orders = this.ordersToShow.filter((order: AdminOrder) => {
      return order.type === this.currentSegment;
    });
    this.dataSource = new MatTableDataSource(orders);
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
      this.logProvider.logAdminError("AdminOrderPage", "search S241", e);
    }
    this.loadingProvider.dismiss();
  }

  errorSwal(error: string) {
    return Swal({
      type: 'error',
      title: 'Error',
      text: error
    });
  }

  ionViewWillLeave() {
    this.subscriptions.forEach(sub => sub.unsubscribe());
  }
}