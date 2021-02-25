import { Component } from '@angular/core';
import { NavController, NavParams, ModalController, ViewController, Events } from 'ionic-angular';
import { GeneralProvider } from '../../providers/API/general/general';
import { LoadingProvider } from '../../providers/loading/loading';
import moment from 'moment';
import { CalendarModalOptions, CalendarModal } from 'ion2-calendar';

declare const require: any;
require('jspdf-autotable');

@Component({
  selector: 'page-reports',
  templateUrl: 'reports.html',
})
export class ReportsPage {

  reportType = 0;
  selectedDate: string;
  selectedDate2: string;
  desde: moment.Moment;
  hasta: moment.Moment;

  constructor(public navCtrl: NavController, public navParams: NavParams, public generalProvider: GeneralProvider,
    public modalCtrl: ModalController, public viewCtrl: ViewController, public events: Events, public loadingProvider: LoadingProvider) {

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
} 