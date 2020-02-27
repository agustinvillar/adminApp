import { Component } from '@angular/core';
<<<<<<< Updated upstream
import { IonicPage, NavController, NavParams } from 'ionic-angular';
=======
import { IonicPage, NavController, NavParams, ModalController, List, DateTime, Form } from 'ionic-angular';
import { GeneralProvider } from '../../providers/API/general/general';
import { Payment } from '../../models/payment';
import moment from 'moment';
import { StoreProvider } from '../../providers/store/store';
import { Store } from '../../models/store';
import { DayConfig, CalendarModalOptions, CalendarModal, CalendarResult } from 'ion2-calendar';
import { filter } from 'rxjs/operator/filter';
import { THIS_EXPR } from '@angular/compiler/src/output/output_ast';
import { count } from 'rxjs/operator/count';
>>>>>>> Stashed changes

/**
 * Generated class for the ModalPaymentsinfoPage page.
 *
 * See https://ionicframework.com/docs/components/#navigation for more info on
 * Ionic pages and navigation.
 */

<<<<<<< Updated upstream
@IonicPage()
=======
>>>>>>> Stashed changes
@Component({
  selector: 'page-modal-paymentsinfo',
  templateUrl: 'modal-paymentsinfo.html',
})
export class ModalPaymentsinfoPage {

<<<<<<< Updated upstream
  constructor(public navCtrl: NavController, public navParams: NavParams) {
  }

  ionViewDidLoad() {
    console.log('ionViewDidLoad ModalPaymentsinfoPage');
  }

}
=======
  paymentQty = 45;
  filterPayments: Array<Payment>;
  _daysConfig: DayConfig[];
  PaymentTypeFriendly: string;
  payments: Array<Payment>;
  TypeOrder: string;
  selectedDate: string;
  selectedDate2: string;
  desde: string;
  hasta: string;
  status: string;

  constructor(public navCtrl: NavController, private storeProvider: StoreProvider, public navParams: NavParams, public generalProvider: GeneralProvider,
    private ModalCtrl: ModalController, public modalCtrl: ModalController) {
      this.getPayments(this.paymentQty);
  }

  getPayments(paymentQty) {
    this.generalProvider.getPaymentsList(paymentQty).then(ListOfPayments => {
      let paymentList = ListOfPayments as Array<Payment>
      this.payments = paymentList;
    }).catch(ex => {
      console.log(ex);
    })
  }
  

  openCalendar() {
    const options: CalendarModalOptions = {
      title: 'Selecione fechas',
      monthFormat: 'MMM YYYY',
      weekdays: ['D', 'L', 'M', 'M', 'J', 'V', 'S'],
      closeIcon: true,
      doneLabel: "Elegir",
      pickMode: 'range',
    };
    let myCalendar = this.modalCtrl.create(CalendarModal, {
      options: options
    });

    myCalendar.present();

    myCalendar.onDidDismiss((date: any, type: string) => {
      if (date) {
        this.selectedDate = moment(date.from.string).format('DD [de] MMM [de] YYYY');
        this.selectedDate2 = moment(date.to.string).format('DD [de] MMM [de] YYYY');
        this.desde = this.selectedDate;
        this.hasta = this.selectedDate2;
      }
    });


    console.log(this.desde);
    console.log("ssssssssssssssssssssssssssssssss");
    console.log(this.hasta);
  }

  eraseDate() {
    this.desde = null;
    this.hasta = null;
  }

  fereshListOfPayments() {
    debugger;
    this.filterPayments = this.payments.slice(0,this.paymentQty);
    if(this.status){
      this.filterPayments = this.filterPayments.filter(p =>{ p.StatusFriendly == this.status} )
    }
     if(this.PaymentTypeFriendly){
       this.filterPayments = this.filterPayments.filter(p =>{ p.PaymentTypeFriendly== this.PaymentTypeFriendly} )
      }
      console.log(this.filterPayments)
  }
 

}
>>>>>>> Stashed changes
