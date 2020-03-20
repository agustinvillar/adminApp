import { Component, ViewChild, ElementRef } from '@angular/core';
import { Order } from "../../models/order";
import moment from 'moment';
import { Chart } from 'chart.js';
import { Events, ModalController, Nav, DateTime } from 'ionic-angular';
import { UserProvider } from '../../providers/user/user';
import { ModalPaymentsinfoPage } from '../modal-paymentsinfo/modal-paymentsinfo';
import { LoadingProvider } from '../../providers/loading/loading';
import { LoadingController, Loading } from 'ionic-angular';
import { GeneralProvider } from '../../providers/API/general/general';
import { InfoToFinances } from '../../models/InfoToFinances';
import { ModuleLoader } from 'ionic-angular/umd/util/module-loader';
import { ToastProvider } from '../../providers/toast/toast';
import { ReportProvider } from '../../providers/report/report';
import { CssSelector, createUrlResolverWithoutPackagePrefix } from '@angular/compiler';

export enum GRAPH_TYPE {
  ORDERS, MONEY
}

@Component({
  selector: 'page-home',
  templateUrl: 'home.html',
})
export class HomePage {
  @ViewChild("barCanvas") barCanvas: ElementRef;

  chartTitle: string;
  typeGraph: string;
  scalesGraph: string;
  barChartOptions: any = {
    scaleShowVerticalLines: true,
    responsive: true
  };
  barChartType: string = 'bar';
  barChartLegend: boolean = false;
  barChartLabels: string[];
  barChartData: any[];

  // other reports
  today: number = 0;
  thisMonth: number = 0;
  thisYear: number = 0;
  pendiente: number = 0;
  preparando: number = 0;
  servido: number = 0;
  cancelado: number = 0;
  total: number = 0;
  pinMenu: boolean;
  orders: Array<Order>
  loader: Loading;
  infoToFinances: InfoToFinances;
  barChart: Chart;
  CharCreated = false;

  constructor(public reportProvider: ReportProvider, private modalCtrl: ModalController,
    public events: Events, private nav: Nav, public userProvider: UserProvider,
    private generalProvider: GeneralProvider, private loading: LoadingProvider, private loadingCtrl: LoadingController) {
    this.refreshChart();
    this.getFinanceDataGraphics();
    this.init();
    this.pinMenu = this.userProvider.getPinUnPin();
    this.events.subscribe("pinUnPin", value => {
      this.pinMenu = value;
    });

  }
  ngOnInit() {
    this.reportProvider.getReport().subscribe(res => {
      let report: any = res;
      this.orders = report.orders;

    });
  }

  getFinanceDataGraphics() {
    this.loader = this.loadingCtrl.create({
      content: 'Cargando..'
    })
    this.loader.present();

    this.generalProvider.getFinanceDataGraphics().then(payments => {
      this.infoToFinances = payments as InfoToFinances;
      this.cancelado = 0;
      this.servido = 0;
      this.preparando = 0;
      this.pendiente = 0;
      this.today = 0;
      this.thisMonth = 0;
      this.thisYear = 0;
      this.total = 0;
      //todo en 0 para que no se sobrescriba
      console.log(payments);
      this.total = Math.round(this.infoToFinances.Total);
      this.pendiente = Math.round(this.infoToFinances.OrdersPending);
      this.cancelado = Math.round(this.infoToFinances.OrdersCanceled);
      this.preparando = Math.round(this.infoToFinances.OrdersPreparing);
      this.servido = Math.round(this.infoToFinances.OrdersServed);
      this.infoToFinances.AmountsPerDay.forEach(element => { this.today += Math.round(element.Total) });
      this.infoToFinances.AmountsPerMonth.forEach(element => { this.thisMonth += Math.round(element.Total) });
      this.infoToFinances.AmountsPerYear.forEach(element => this.thisYear += Math.round(element.Total));
      debugger;
    }).catch(ex => {
      console.log(ex);
    })
    this.loader.dismiss();
  }

  ///by Elias
  CreatingData(DataSet: any[], type: 'Total' | 'Orders', scale: 'Hora' | 'Day' | 'Quincena') {
    this.clean()
    debugger;
    let label = [];
    let data = [];

    if (scale == 'Day') {
      for (let i = 0; i < moment().daysInMonth(); i++)
        data[i] = 0;
      for (let i = 0; i < DataSet.length; i++) {
        let idx = DataSet[i][scale].split('T')[0].split('-')[2];
        idx = Number.parseInt(idx)
        data[idx] = DataSet[i][type];
      }
      let year = moment().year();
      let month = moment().month() + 1;

      for (let i = 1; i <= moment().daysInMonth(); i++)
        label.push(year + "-" + month + "-" + i)

      this.barChartLabels = label;
      if (type == "Total")
        this.barChartData = [{ data: data, label: '$' }]
      else
        this.barChartData = [{ data: data, label: 'Cantidad' }]

    }


    if (scale == 'Hora') {
      for (let i = 0; i <= 24; i++) {
        data[i] = 0;
        label[i] = i + ':00'
      }
      for (let i = 0; i < DataSet.length; i++) {
        let idx = Number.parseInt(DataSet[i][scale]);
        data[idx] = DataSet[i][type];
      }
      this.barChartLabels = label;
      if (type == "Total")
        this.barChartData = [{ data: data, label: '$' }]
      else
        this.barChartData = [{ data: data, label: 'Cantidad' }]

    }

    if (scale == 'Quincena') {

      label = ["2020-01-01", "2020-01-31", "2020-02-01", "2020-02-29", "2020-03-01", "2020-03-31",
        "2020-04-01", "2020-04-30", "2020-05-01", "2020-05-31", "2020-06-01", "2020-06-30",
        "2020-07-01", "2020-07-31", "2020-08-01", "2020-08-31", "2020-09-01", "2020-09-30", "2020-10-01",
        "2020-10-31", "2020-11-01", "2020-11-30", "2020-12-01", "2020-12-31"]

      for (let i = 0; i < 24; i++) {
        let labelsplit = label[i].split('-');
        label[i] = moment().year() + "-" + labelsplit[1] + "-" + labelsplit[2];  //(1, 0, "baz")
      }



      for (let i = 0; i < 24; i++)
        data[i] = 0;

      for (let i = 0; i < DataSet.length; i++) {
        let day = DataSet[i][scale].split('T')[0].split('-')[2];
        day = Number.parseInt(day)
        let month = DataSet[i][scale].split('T')[0].split('-')[1];
        month = Number.parseInt(month)
        let idx: number;
        if (day == 1)
          idx = (month * 2) - 2;
        else
          idx = (month * 2) - 1;
        data[idx] = DataSet[i][type];
      }

      this.barChartLabels = label;
      if (type == "Total")
        this.barChartData = [{ data: data, label: '$' }]
      else
        this.barChartData = [{ data: data, label: 'Cantidad' }]
    }

    if (this.barChart != undefined || this.barChart != null)
      this.barChart.destroy()

    const colors = "borderColor:'rgba(255, 99, 132, 1)', backgroundColor:'rgba(255, 99, 132, 0.2)'"

    this.barChart = new Chart(this.barCanvas.nativeElement, {
      type: this.barChartType,
      data: {
        labels: label,
        datasets: type == 'Total' ?
          [{ data: data, label: '$', borderColor: 'rgba(255, 99, 132, 1)', backgroundColor: 'rgba(255, 99, 132, 0.2)' }] :
          [{ data: data, label: 'Cantidad', borderColor: 'rgba(255, 99, 132, 1)', backgroundColor: 'rgba(255, 99, 132, 0.2)' }]
      },
      options: this.barChartOptions
    })


  }

  init() {
    this.scalesGraph = 'year';
    this.typeGraph = 'money';
    this.scaleOfYear();
    this.ngOnInit();

  }

  refreshChart() {
    debugger;
    this.getFinanceDataGraphics();
    var localLocale = moment(moment(), 'YYYY-MM-DD HH:mm');
    moment.locale('es');
    localLocale.locale(false);

    if (this.scalesGraph == 'year' && this.typeGraph == 'money') {
      this.CreatingData(this.infoToFinances.AmountsPerYear, 'Total', 'Quincena');
      this.chartTitle = 'Ingresos por Año - ' + new Date().getFullYear();
    }
    if (this.scalesGraph == 'month' && this.typeGraph == 'money') {
      this.CreatingData(this.infoToFinances.AmountsPerMonth, 'Total', 'Day');
      this.chartTitle = 'Ingresos por mes - ' + localLocale.format('MMMM');
    }
    if (this.scalesGraph == 'days' && this.typeGraph == 'money') {
      this.CreatingData(this.infoToFinances.AmountsPerDay, 'Total', 'Hora');
      this.chartTitle = 'Ingresos por día - ' + localLocale.format('dddd Do [de] MMMM');
    }
    if (this.scalesGraph == 'year' && this.typeGraph == 'quantity') {
      this.CreatingData(this.infoToFinances.OrdersPerDay, 'Orders', 'Quincena');
      this.chartTitle = 'Órdenes por año';
    }
    if (this.scalesGraph == 'month' && this.typeGraph == 'quantity') {
      this.CreatingData(this.infoToFinances.OrdersPerMonth, 'Orders', 'Day');
      this.chartTitle = 'Órdenes por mes';
    }
    if (this.scalesGraph == 'days' && this.typeGraph == 'quantity') {
      this.CreatingData(this.infoToFinances.OrdersPerYear, 'Orders', 'Hora');
      this.chartTitle = 'Órdenes por día';
    }
    debugger;

  }

  LisOfPaymentsPage() {
    this.nav.push(ModalPaymentsinfoPage)
  }

  //* for testing
  random(): number {
    return Math.floor(Math.random() * 100) + 1;
  }
  clean() {
    this.barChartLabels = [];
    this.barChartData = [];
  }

  scaleOfYear() {
    this.barChartLabels = ["2020-01-01", "2020-01-31", "2020-02-01", "2020-02-29", "2020-03-01", "2020-03-31",
      "2020-04-01", "2020-04-30", "2020-05-01", "2020-05-31", "2020-06-01", "2020-06-30",
      "2020-07-01", "2020-07-31", "2020-08-01", "2020-08-31", "2020-09-01", "2020-09-30", "2020-10-01",
      "2020-10-31", "2020-11-01", "2020-11-30", "2020-12-01", "2020-12-31"]

  }

}
