import { Component } from '@angular/core';
import { NavController, NavParams, ModalController, ViewController, Events } from 'ionic-angular';
import { GeneralProvider } from '../../providers/API/general/general';
import { LoadingProvider } from '../../providers/loading/loading';
import moment from 'moment';
import { CalendarModalOptions, CalendarModal } from 'ion2-calendar';
import { UserProvider } from '../../providers/user/user';

declare const require: any;
require('jspdf-autotable');

@Component({
  selector: 'page-reports',
  templateUrl: 'reports.html',
})
export class ReportsPage {

  store;

  reportType = "pagos";
  reportQty = -1;

  selectedDate: string;
  selectedDate2: string;
  desde: moment.Moment;
  hasta: moment.Moment;

  waiterReportType = 0;
  listOfWaiters = [];
  waiter;
  tipReportFilter = 0;

  subsciptions = [];

  constructor(public navCtrl: NavController, public navParams: NavParams, public generalProvider: GeneralProvider, public userProvider: UserProvider,
    public modalCtrl: ModalController, public viewCtrl: ViewController, public events: Events, public loadingProvider: LoadingProvider) {
      this.store = navParams.get('store');
  }

  getReport(reportQty) {
    switch (this.reportType) {
      case "consumos": {
        //consumos
        break;
      }
      case "stock": {
        //stock
        break;
      }
      case "personal": {

        break;
      }
    }
  }

  getWaiters(){
    if(this.reportType=="personal" && this.waiterReportType==0){
      let subWaiters = this.userProvider.getWaiters(this.store.id).subscribe(waiters => {
        this.listOfWaiters = waiters;
        this.subsciptions.push(subWaiters);
        return true;
      });
    }else{
      return false;
    }
  }

  openCalendar() {
    let firstDayOfYear =  this.generalProvider.getCalculatedTime().subtract(1, 'y');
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

    myCalendar.onDidDismiss((date: any) => {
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
  
  generatePDF() {

  }

  print() {

  }

  ionViewWillLeave() {
    this.subsciptions.forEach(sub => {
      sub.unsubscribe();
    });
  }
} 