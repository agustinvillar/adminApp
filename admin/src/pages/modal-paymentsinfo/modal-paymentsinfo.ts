import { Component } from '@angular/core';
import { IonicPage, NavController, NavParams, ModalController, List, DateTime, Form, ViewController, Events } from 'ionic-angular';
import { GeneralProvider } from '../../providers/API/general/general';
import { Payment } from '../../models/payment';
import moment from 'moment';
import { StoreProvider } from '../../providers/store/store';
import { Store } from '../../models/store';
import { DayConfig, CalendarModalOptions, CalendarModal, CalendarResult } from 'ion2-calendar';
import { filter } from 'rxjs/operator/filter';
import { THIS_EXPR } from '@angular/compiler/src/output/output_ast';
import { count } from 'rxjs/operator/count';
import { ModalPage } from '../abstracts/modal';
import { PageTypeInterface } from '../interfaces/pageType';
import * as Enums from '../../app/enums';

@Component({
  selector: 'page-modal-paymentsinfo',
  templateUrl: 'modal-paymentsinfo.html',
})
export class ModalPaymentsinfoPage extends ModalPage implements PageTypeInterface {

  paymentQty = 45;
  filterPayments: Array<Payment>;
  _daysConfig: DayConfig[];
  PaymentTypeFriendly: string;
  payments: Array<Payment>;
  TypeOrder: string;
  selectedDate: string;
  selectedDate2: string;
  desde: any;
  hasta: any;
  status: string;

  constructor(public navCtrl: NavController, private storeProvider: StoreProvider, public navParams: NavParams, public generalProvider: GeneralProvider,
    public modalCtrl: ModalController, public viewCtrl: ViewController, public events: Events) {
    super(viewCtrl, events)
    this.getPayments(this.paymentQty);
  }

  getPayments(paymentQty) {
    this.generalProvider.getPaymentsList(paymentQty).then(ListOfPayments => {
      let paymentList = ListOfPayments as Array<Payment>
      this.payments = paymentList;
      this.fereshListOfPayments();
    }).catch(ex => {
      console.log(ex);
    })
  }


  openCalendar() {
    let firstDayOfYear = moment().subtract(1, 'y');
    const options: CalendarModalOptions = {
      title: 'Selecione fechas',
      monthFormat: 'MMM YYYY',
      weekdays: ['D', 'L', 'M', 'M', 'J', 'V', 'S'],
      from: firstDayOfYear.toDate(),
      doneLabel: "Elegir",
      pickMode: 'range',
      defaultScrollTo: new Date(),
      to: new Date()
    };
    let myCalendar = this.modalCtrl.create(CalendarModal, {
      options: options
    });

    myCalendar.present();

    myCalendar.onDidDismiss((date: any, type: string) => {
      if (date) {
        this.desde = moment(date.from.string)
        this.hasta = moment(date.to.string);
        this.selectedDate = moment(date.from.string).format('DD/MM/YYYY');
        this.selectedDate2 = moment(date.to.string).format('DD/MM/YYYY');

      }
    });
  }

  eraseDate() {
    this.desde = null;
    this.hasta = null;
    this.selectedDate = null;
    this.selectedDate2 = null;
  }

  fereshListOfPayments() {

    this.filterPayments = this.payments.slice(0, this.paymentQty);
    if (this.status && this.status != '...') {
      this.filterPayments = this.filterPayments.filter(p => p.StatusFriendly.toUpperCase() == this.status.toUpperCase())
    }

    if (this.PaymentTypeFriendly && this.PaymentTypeFriendly != '...') {
      this.filterPayments = this.filterPayments.filter(p => p.PaymentTypeFriendly.toUpperCase() == this.PaymentTypeFriendly.toUpperCase())
    }

    if (this.TypeOrder && this.TypeOrder != '...') {
      this.filterPayments = this.filterPayments.filter(p => p.TypeFriendly.toUpperCase() == this.TypeOrder.toUpperCase())
    }

    if (this.desde && this.hasta) {
      this.filterPayments = this.filterPayments.filter(p => moment(p.DateCreated, 'DD-MM-YYYY HH:mm') < this.hasta && moment(p.DateCreated, 'DD-MM-YYYY HH:mm') > this.desde)
    }
  }

  getType() {
    return Enums.PageType.Modal
  }
} 
