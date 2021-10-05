import { Component } from '@angular/core';
import { MatTableDataSource } from '@angular/material';
import { CalendarModal, CalendarModalOptions, DayConfig } from 'ion2-calendar';
import {
  Events,
  IonicPage,
  ModalController,
  NavController,
  NavParams,
  ViewController,
} from 'ionic-angular';
import moment from 'moment';
import Swal from 'sweetalert2';
import { GeneralProvider } from '../../providers/API/general/general';
import { MethodEnum, PaymentDto } from '../../providers/API/model/PaymentDto';
import { LoadingProvider } from '../../providers/loading/loading';
import { ModalPage } from '../abstracts/modal';

declare const require: any;
const jsPDF = require('jspdf');
require('jspdf-autotable');

@IonicPage()
@Component({
  selector: 'page-modal-paymentsinfo',
  templateUrl: 'modal-paymentsinfo.html',
})
export class ModalPaymentsinfoPage extends ModalPage {
  get paymentMethod() {
    return MethodEnum;
  }
  paymentQty = -1;
  filterPayments: Array<PaymentDto>;
  _daysConfig: DayConfig[];
  PaymentTypeFriendly: string;
  payments: Array<PaymentDto>;
  TypeOrder: string;
  selectedDate: string;
  selectedDate2: string;
  desde: moment.Moment;
  hasta: moment.Moment;
  status: string;
  all = 'Todo';
  dataSource: MatTableDataSource<any>;
  displayedColumns = [
    'TransactionAmount',
    'CustomerEmail',
    'StatusName',
    'MethodName',
    'TypeName',
    'DateCreated',
  ];

  constructor(
    public navCtrl: NavController,
    public navParams: NavParams,
    public generalProvider: GeneralProvider,
    public modalCtrl: ModalController,
    public viewCtrl: ViewController,
    public events: Events,
    public loadingProvider: LoadingProvider
  ) {
    super(viewCtrl, events);
    this.getPayments(this.paymentQty);
  }

  async getPayments(paymentQty) {
    this.loadingProvider.present('cargando...');
    let ListOfPayments = await this.generalProvider.getPaymentsList(paymentQty);
    let paymentList = ListOfPayments as Array<PaymentDto>;
    this.payments = paymentList;
    this.refreshListOfPayments();
    this.dataSource = new MatTableDataSource(this.filterPayments);
    this.loadingProvider.dismiss();
  }

  openCalendar() {
    let firstDayOfYear = this.generalProvider
      .getCalculatedTime()
      .subtract(1, 'y');
    const options: CalendarModalOptions = {
      title: 'Selecione fechas',
      monthFormat: 'MMM YYYY',
      weekdays: ['D', 'L', 'M', 'M', 'J', 'V', 'S'],
      from: firstDayOfYear.toDate(),
      doneLabel: 'Elegir',
      pickMode: 'range',
      defaultScrollTo: new Date(),
      to: new Date(),
    };
    let myCalendar = this.modalCtrl.create(CalendarModal, {
      options: options,
    });

    myCalendar.present();

    myCalendar.onDidDismiss((date: any) => {
      if (date) {
        this.desde = moment(date.from.string);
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

  refreshListOfPayments() {
    this.filterPayments = this.payments;
    if (this.status && this.status != 'Todo') {
      this.filterPayments = this.filterPayments.filter(
        (p) => p.StatusName.toUpperCase() == this.status.toUpperCase()
      );
    }

    if (this.PaymentTypeFriendly && this.PaymentTypeFriendly != 'Todo') {
      this.filterPayments = this.filterPayments.filter(
        (p) =>
          p.MethodName.toUpperCase() == this.PaymentTypeFriendly.toUpperCase()
      );
    }

    if (this.TypeOrder && this.TypeOrder != 'Todo') {
      this.filterPayments = this.filterPayments.filter(
        (p) => p.TypeName.toUpperCase() == this.TypeOrder.toUpperCase()
      );
    }

    if (this.desde && this.hasta) {
      this.filterPayments = this.filterPayments.filter(
        (p) =>
          moment(p.DateCreated, 'DD-MM-YYYY') <= this.hasta &&
          moment(p.DateCreated, 'DD-MM-YYYY') >= this.desde
      );
    }
    this.orderListOfPayments();
  }

  orderListOfPayments() {
    this.filterPayments = this.filterPayments.sort(function (a, b) {
      if (
        moment(a.DateCreated, 'DD/MM/YYYY HH:mm') <
        moment(b.DateCreated, 'DD/MM/YYYY HH:mm')
      ) {
        return 1;
      }
      if (
        moment(a.DateCreated, 'DD/MM/YYYY HH:mm') >
        moment(b.DateCreated, 'DD/MM/YYYY HH:mm')
      ) {
        return -1;
      }
      return 0;
    });
  }

  generatePDF() {
    if (this.filterPayments && this.filterPayments.length != 0) {
      var columns = [
        {
          title: 'Precio',
          dataKey: 'price',
        },
        {
          title: 'Email de cliente',
          dataKey: 'email',
        },
        {
          title: 'Estado',
          dataKey: 'status',
        },
        {
          title: 'Tipo de pago',
          dataKey: 'paymentMethod',
        },
        {
          title: 'Tipo de consumo',
          dataKey: 'orderType',
        },
        {
          title: 'Fecha',
          dataKey: 'date',
        },
      ];
      var rows = [];
      this.filterPayments.forEach((payment) => {
        rows.push({
          price: '$' + payment.TransactionAmount.toString(),
          email: payment.CustomerEmail,
          status: payment.StatusName,
          paymentMethod:
            payment.MethodName == null ? 'efectivo' : payment.MethodName,
          orderType: payment.TypeName,
          date: payment.DateCreated,
        });
      });

      var doc = new jsPDF('p', 'pt');
      doc.autoTable(columns, rows);

      doc.save('ListaDePagos.pdf');
    } else {
      Swal({
        title: 'No hay pagos para mostrar',
        type: 'error',
        timer: 2000,
        showCloseButton: false,
        showCancelButton: false,
        showConfirmButton: false,
      });
    }
  }
}
