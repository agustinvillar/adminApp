import { Component } from '@angular/core';
import { NavController, NavParams, ModalController } from 'ionic-angular';
import { GeneralProvider } from '../../providers/API/general/general';
import { Payment } from '../../models/payment';
import moment from 'moment';
import { DayConfig, CalendarModalOptions, CalendarModal } from 'ion2-calendar';
import Swal from 'sweetalert2';

declare const require: any;
const jsPDF = require('jspdf');
require('jspdf-autotable');

@Component({
  selector: 'page-modal-paymentsinfo',
  templateUrl: 'modal-paymentsinfo.html',
})
export class ModalPaymentsinfoPage {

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

  constructor(public navCtrl: NavController, public navParams: NavParams, public generalProvider: GeneralProvider,
    public modalCtrl: ModalController) {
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
      this.filterPayments = this.filterPayments.filter(p => p.StatusFriendly.toUpperCase() == this.status.toUpperCase())
      }

    if(this.PaymentTypeFriendly && this.PaymentTypeFriendly != '...'){
       this.filterPayments = this.filterPayments.filter(p => p.PaymentTypeFriendly.toUpperCase() == this.PaymentTypeFriendly.toUpperCase() )
      }
      
     if(this.TypeOrder && this.TypeOrder != '...'){
        this.filterPayments = this.filterPayments.filter(p => p.TypeFriendly.toUpperCase() == this.TypeOrder.toUpperCase() )
      }

      if(this.desde && this.hasta){
        this.filterPayments = this.filterPayments.filter(p => moment(p.DateCreated, 'DD-MM-YYYY HH:mm') < this.hasta &&  moment(p.DateCreated, 'DD-MM-YYYY HH:mm') > this.desde)
      }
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
          title: "Status",
          dataKey: "status"
        },
        {
          title: "Tipo de pago",
          dataKey: "paymentType"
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
          "status": payment.StatusFriendly,
          "paymentType" : payment.PaymentTypeFriendly,
          "paymentMethod" : payment.PaymentMethod==null? "efectivo" : payment.PaymentMethod,
          "orderType" : payment.TypeFriendly,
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