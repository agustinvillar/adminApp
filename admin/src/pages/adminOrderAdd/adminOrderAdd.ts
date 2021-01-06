import { Component } from '@angular/core';
import { ModalController } from 'ionic-angular';

import { AdminCustomer } from '../../models/adminCustomer';
import { Store } from '../../models/store';

import { ModalAddOrderPage } from '../modal-add-order/modal-add-order';

import { StoreProvider } from '../../providers/store/store';

import Swal from 'sweetalert2';

@Component({
  selector: 'page-adminorderadd',
  templateUrl: 'adminOrderAdd.html',
})
export class AdminOrderAddPage {
  store: Store;
  adminCustomer: AdminCustomer;
  date: Date;
  minDate: Date;
  maxDate: Date;
  hour: string;

  constructor (
    public storeProvider: StoreProvider, public modalCtrl: ModalController
  ) {
    this.store = this.storeProvider.getCurrent();
    this.initDates();
  }

  initDates() {
    this.date = new Date();
    const currentDate = this.date.getDate();
    const currentMonth = this.date.getMonth();
    const currentYear = this.date.getFullYear();

    this.minDate = new Date(currentYear, currentMonth - 1, currentDate);
    this.maxDate = new Date(currentYear + 1, currentMonth, currentDate);
  }

  setCustomer(adminCustomer: AdminCustomer) {
    this.adminCustomer = adminCustomer;
  }

  setHour(hour: string) {
    this.hour = hour;
    console.log('date: ', this.date)
  }

  addOrder() {
    this.modalCtrl.create(ModalAddOrderPage, {}).present();
  }

  errorSwal(error: string) {
    return Swal({
      type: 'error',
      title: 'Error',
      text: error
    });
  }
}