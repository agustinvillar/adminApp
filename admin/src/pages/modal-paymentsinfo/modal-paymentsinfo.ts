import { MethodEnum } from './../../models/payment';
import { Component } from '@angular/core';
import { NavController, NavParams, ModalController, List, DateTime, Form, ViewController, Events } from 'ionic-angular';
import { GeneralProvider } from '../../providers/API/general/general';
import { Payment } from '../../models/payment';
import moment from 'moment';
import { StoreProvider } from '../../providers/store/store';
import { DayConfig, CalendarModalOptions, CalendarModal } from 'ion2-calendar';
import { ModalPage } from '../abstracts/modal';
import Swal from 'sweetalert2';

declare const require: any;
const jsPDF = require('jspdf');
require('jspdf-autotable');

@Component({
  selector: 'page-modal-paymentsinfo',
  templateUrl: 'modal-paymentsinfo.html',
})
export class ModalPaymentsinfoPage extends ModalPage {
  get paymentMethod() { return MethodEnum; }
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
    public modalCtrl: ModalController, public viewCtrl:ViewController, public events: Events) {
      super(viewCtrl, events)
      this.getPayments(this.paymentQty);
  }

  getPayments(paymentQty) {
    this.generalProvider.getPaymentsList(paymentQty).then(ListOfPayments => {
      let paymentList = ListOfPayments as Array<Payment>
      this.payments = paymentList;
      this.fereshListOfPayments();
    }).catch(ex => {
    })
  }
  

  openCalendar() {
    let firstDayOfYear = moment().subtract(1, 'y');
    const options: CalendarModalOptions = {
      title: 'Selecione fechas',
      monthFormat: 'MMM YYYY' ,
      weekdays: ['D', 'L', 'M', 'M', 'J', 'V', 'S'],
      from:firstDayOfYear.toDate(),
      doneLabel: "Elegir",
      pickMode: 'range',
      defaultScrollTo: new Date(),
      to:new Date()
    };
    let myCalendar = this.modalCtrl.create(CalendarModal, {
      options: options
    });

    myCalendar.present();

    myCalendar.onDidDismiss((date: any) => {
      if (date) {
        this.desde =  moment(date.from.string)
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
  
    this.filterPayments = this.payments.slice(0,this.paymentQty);
    if(this.status && this.status != '...'){
      this.filterPayments = this.filterPayments.filter(p => p.StatusName.toUpperCase() == this.status.toUpperCase())
      }

    if(this.PaymentTypeFriendly && this.PaymentTypeFriendly != '...'){
       this.filterPayments = this.filterPayments.filter(p => p.MethodName.toUpperCase() == this.PaymentTypeFriendly.toUpperCase() )
      }
      
     if(this.TypeOrder && this.TypeOrder != '...'){
        this.filterPayments = this.filterPayments.filter(p => p.TypeName.toUpperCase() == this.TypeOrder.toUpperCase() )
      }

      if(this.desde && this.hasta){
        this.filterPayments = this.filterPayments.filter(p => moment(p.DateCreated, 'DD-MM-YYYY HH:mm') < this.hasta &&  moment(p.DateCreated, 'DD-MM-YYYY HH:mm') > this.desde)
      }

      this.orderListOfPayments();
  }

  orderListOfPayments() {
    this.filterPayments = this.filterPayments.sort(function (a, b) {
      if (a.DateCreated < b.DateCreated) {
        return 1;
      }
      ;
      if (a.DateCreated > b.DateCreated) {
        return -1;
      }
      ;
      return 0;
    });
  }

  generatePDF(){
    if(this.filterPayments && this.filterPayments.length != 0){
      var columns = [
        {
          title: "Precio",
          dataKey: "price"
        },
        {
          title: "Email de cliente",
          dataKey: "email"
        },
        {
          title: "Estado",
          dataKey: "status"
        },
        {
          title: "Método de pago",
          dataKey: "paymentMethod"
        },
        {
          title: "Tipo de pedido",
          dataKey: "orderType"
        },
        {
          title: "Fecha",
          dataKey: "date"
        },
      ];
      var rows = [];
      this.filterPayments.forEach(payment => {
        rows.push({
          "price": "$" + payment.TransactionAmount.toString(),
          "email": payment.CustomerEmail,
          "status": payment.StatusName,
          "paymentMethod" : payment.MethodName==null? "efectivo" : payment.MethodName,
          "orderType" : payment.TypeName,
          "date" : payment.DateCreated
        });
      });
      
      var doc = new jsPDF('p', 'pt');
      doc.autoTable(columns, rows);

      doc.save('ListaDePagos.pdf');
    }else{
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