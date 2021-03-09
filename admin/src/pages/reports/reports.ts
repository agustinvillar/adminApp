import { Component } from '@angular/core';
import { NavController, NavParams, ModalController, ViewController, Events } from 'ionic-angular';
import { GeneralProvider } from '../../providers/API/general/general';
import { LoadingProvider } from '../../providers/loading/loading';
import moment from 'moment';
import { CalendarModalOptions, CalendarModal } from 'ion2-calendar';
import { UserProvider } from '../../providers/user/user';
import { TableMovementsProvider } from '../../providers/tableMovements/tableMovements';
import swal from 'sweetalert2';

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
  typeReportFilter = 0;

  waitersTables = [];

  subsciptions = [];

  constructor(public navCtrl: NavController, public navParams: NavParams, public generalProvider: GeneralProvider, public userProvider: UserProvider,
    public modalCtrl: ModalController, public viewCtrl: ViewController, public events: Events, public loadingProvider: LoadingProvider, public tableProvider: TableMovementsProvider) {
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
        if(this.waiterReportType == 0){
          if(this.waiter) {
            let waiterSub = this.tableProvider.getTableMovementsFromWaiter(this.waiter.id).subscribe(tables => {
              tables = this.filterByDate(tables);
              this.createListTablesFromWaiter(tables);
            });
            this.subsciptions.push(waiterSub);
          }else {
            swal({
              title: 'Error',
              titleText: 'Debe seleccionar un mozo',
              type: 'error'
            });
          }
        }else if(this.waiterReportType == 1){
          let waiterSub = this.tableProvider.getTableMovementsWithWaiter().subscribe(tables =>{
            tables = this.filterByPeriod(tables);
            tables.forEach(table => {
              let instance = this.waitersTables.find(t => t.waiter == table.waiter);
              if (!instance) {
                this.waitersTables.push({ 'waiter': table.waiter.name, 'tip': table.propina });
              } else {
                let waiterInstance = this.waitersTables.find(t => t.waiter == instance.waiter)
                this.waitersTables = this.waitersTables.filter(t => t.waiter != instance.waiter);
                instance.tip += waiterInstance.tip;
                this.waitersTables.push(instance);
              }
            });
          });
          this.subsciptions.push(waiterSub);
        }
        break;
      }
    }
  }

  private filterByPeriod(tables) {
    this.hasta = moment();
    if (this.typeReportFilter == 0) {
      this.desde = moment().startOf('day');
    } else if (this.typeReportFilter == 1) {
      this.desde = this.hasta.subtract(1, 'months').date(1);
    } else {
      this.desde = null;
    }
    tables = this.filterByDate(tables);
    return tables;
  }

  private createListTablesFromWaiter(tables) {
    tables.forEach(table => {
      let instance = this.waitersTables.find(t => t.number == table.tableNumberId);
      if (!instance) {
        this.waitersTables.push({ 'number': table.tableNumberId, 'occurrences': 1 });
      } else {
        this.waitersTables = this.waitersTables.filter(t => t.number != instance.number);
        instance.occurrences++;
        this.waitersTables.push(instance);
      }
    });
  }

  private filterByDate(list) {
    if (this.desde && this.hasta) {
      list = list.filter(p => moment(p.openedAt, 'DD-MM-YYYY') <= this.hasta
        && moment(p.openedAt, 'DD-MM-YYYY') >= this.desde);
    }
    return list;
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