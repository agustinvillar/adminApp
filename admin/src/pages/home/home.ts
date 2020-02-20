import { SettingProvider } from '../../providers/setting/setting';
import { Component } from '@angular/core';
import { ReportProvider } from "../../providers/report/report";
import { OrderProvider } from "../../providers/order/order";
import { Order } from "../../models/order";
import moment from 'moment';
import { GeneralProvider } from '../../providers/API/general/general';
import { Events } from 'ionic-angular';
import { Events, ModalController, NavController } from 'ionic-angular';
import { UserProvider } from '../../providers/user/user';
import { ModalPaymentsinfoPage } from '../modal-paymentsinfo/modal-paymentsinfo';

export enum GRAPH_TYPE {
  ORDERS, MONEY
}

@Component({
  selector: 'page-home',
  templateUrl: 'home.html',
})
export class HomePage {

  orders: Array<Order>;
  chartTitle: string;
  typeGraph: string;
  graphicData: any;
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
  today: number;
  thisMonth: number;
  thisYear: number;
  pendiente: number = 0;
  preparando: number = 0;
  servido: number = 0;
  cancelado: number = 0;
  avg: number;
  total: number;
  pinMenu: boolean;

  constructor(public reportProvider: ReportProvider, public orderProvider: OrderProvider,
    public settingProvider: SettingProvider,private ModalCtrl : ModalController, public events: Events,
     public userProvider: UserProvider, public generalProvider: GeneralProvider,
     public nav: NavController) {
    this.pinMenu = this.userProvider.getPinUnPin();

    this.generalProvider.getFinanceDataGraphics().then(graphics => {
      debugger;
     let modal = ModalCtrl.create
      // this.graphicData = graphics;
      console.log('SDFSDFSFSFSDFFAAAAAA7FAFAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASDFSDF', graphics );
    }).catch(ex => {
      debugger;
      console.log(ex)
    })

    this.events.subscribe("pinUnPin", value => {
      this.pinMenu = value;
    });

    
    this.reportProvider.getReport().subscribe(res => {
      let report: any = res;
      this.today = report.today;
      this.thisMonth = report.thisMonth;
      this.thisYear = report.thisYear;
      this.pendiente = report.pendiente;
      this.preparando = report.preparando;
      this.servido = report.servido;
      this.cancelado = report.cancelados;
      this.avg = report.averange;
      this.total = report.total;
      this.orders = report.orders;
      this.refreshChart();
    });
    this.init();
  }
  
  init() {
    this.scalesGraph = 'days';
    this.typeGraph = 'money';
    this.scaleOfYear();
    this.refreshChart();
  }
  
  gotoinfopayments() {
    
  }
  
  refreshChart() {
    var localLocale = moment(moment(), 'YYYY-MM-DD HH:mm');
    moment.locale('es');
    localLocale.locale(false);

    if (this.scalesGraph == 'year' && this.typeGraph == 'money') {
      let scale = this.scaleOfYear();
      this.addLine(this.getDataForYear(GRAPH_TYPE.MONEY, scale.length), scale, '$');
      this.chartTitle = 'Ingresos por Año - ' + new Date().getFullYear();
    }
    if (this.scalesGraph == 'month' && this.typeGraph == 'money') {
      let scale = this.scaleOfMonth();
      this.addLine(this.getDataForMonth(GRAPH_TYPE.MONEY, scale.length), scale, '$');
      this.chartTitle = 'Ingresos por mes - ' + localLocale.format('MMMM');
    }
    if (this.scalesGraph == 'days' && this.typeGraph == 'money') {
      this.addLine(this.getDataForDays(GRAPH_TYPE.MONEY), this.scaleDay(), '$');
      this.chartTitle = 'Ingresos por día - ' + localLocale.format('dddd Do [de] MMMM');
    }
    if (this.scalesGraph == 'year' && this.typeGraph == 'quantity') {
      let scale = this.scaleOfYear();
      this.addLine(this.getDataForYear(GRAPH_TYPE.ORDERS, scale.length), scale, 'Cantidad');
      this.chartTitle = 'Órdenes por año';
    }
    if (this.scalesGraph == 'month' && this.typeGraph == 'quantity') {
      let scale = this.scaleOfMonth();
      this.addLine(this.getDataForMonth(GRAPH_TYPE.ORDERS, scale.length), scale, 'Cantidad');
      this.chartTitle = 'Órdenes por mes';
    }
    if (this.scalesGraph == 'days' && this.typeGraph == 'quantity') {
      this.addLine(this.getDataForDays(GRAPH_TYPE.ORDERS), this.scaleDay(), 'Cantidad');
      this.chartTitle = 'Órdenes por día';
    }
  }

  getDataForDays(type: GRAPH_TYPE): number[] {
    let data: number[] = [];

    if (!this.orders)
      return data;

    for (let i = 0; i < 24; i++) {

      let startHour = new Date().setHours(i, 0, 0, 0);
      let endHour = new Date().setHours(i, 59, 0, 0);

      let ordenes = this.filterOrders(startHour, endHour);

      if (type == GRAPH_TYPE.MONEY)
        data.push(this.sumTotal(ordenes));
      else
        data.push(this.sumQuantity(ordenes));
    }
    return data;
  }
  getDataForMonth(type: GRAPH_TYPE, days: number): number[] {
    let data: number[] = [];

    if (!this.orders)
      return data;

    let today = new Date();

    for (let i = 1; i <= days; i++) {

      let startDay = Date.UTC(today.getFullYear(), today.getMonth(), i, 0, 0, 0, 0);
      let endDay = Date.UTC(today.getFullYear(), today.getMonth(), i, 23, 59, 59, 999);

      let ordenes = this.filterOrders(startDay, endDay);
      if (type == GRAPH_TYPE.MONEY)
        data.push(this.sumTotal(ordenes));
      else
        data.push(this.sumQuantity(ordenes));
    }

    return data;
  }
  getDataForYear(type: GRAPH_TYPE, days: number): number[] {
    let data: number[] = [];

    if (!this.orders)
      return data;

    let today = new Date();
    let isFirtsQuincena = true;

    for (let i = 0; i < 24; i++) {

      let start: number;
      let end: number;

      if (isFirtsQuincena) {
        start = Date.UTC(today.getFullYear(), i / 2, 1, 0, 0, 0, 0);
        end = Date.UTC(today.getFullYear(), i / 2, 14, 23, 59, 59, 999);
      } else {
        start = Date.UTC(today.getFullYear(), i - 1, 15, 0, 0, 0, 0);
        end = Date.UTC(today.getFullYear(), i - 1, days, 23, 59, 59, 999);
      }

      let ordenes = this.filterOrders(start, end);

      if (type == GRAPH_TYPE.MONEY)
        data.push(this.sumTotal(ordenes));
      else
        data.push(this.sumQuantity(ordenes));

      isFirtsQuincena = !isFirtsQuincena;
    }
    return data;
  }

  //* for testing
  random(): number {
    return Math.floor(Math.random() * 100) + 1;
  }
  clean() {
    this.barChartLabels = [];
    this.barChartData = [];
  }
  
  gotoPayments(){
    this.nav.push(ModalPaymentsinfoPage);
  }

  addLine(data: number[], labels: string[], dataLabel: string) {
    const line = { data: data, label: dataLabel }
    this.barChartData = [line];
    this.barChartLabels = labels;
  }
  scaleDay(): string[] {
    let scaleOfDay: string[] = [];
    let miliseconds = new Date().setHours(0, 0, 0, 0);
    let date = new Date(miliseconds);
    for (let i = 0; i < 24; i++) {
      scaleOfDay.push(date.toTimeString().substring(0, 5));
      date.setHours(date.getHours() + 1);
    }
    return scaleOfDay;
  }
  scaleOfMonth(): string[] {

    let scale: string[] = [];
    let miliseconds = new Date().setDate(1);
    let date = new Date(miliseconds);
    let currentMonth = new Date().getMonth();
    let currentYear = new Date().getFullYear();
    let lastDayOfMonth = new Date(currentYear, currentMonth, 0).getDate() + 1;

    while (date.getMonth() == currentMonth) {
      scale.push(date.getDate().toString());
      let ms = date.setDate(date.getDate() + 1);
      date = new Date(ms);
      if (date.getDate() == lastDayOfMonth) {
        scale.push(date.getDate().toString());
        break;
      }
    }
    return scale;
  }
  scaleOfYear(): string[] {

    let scaleOfYear: string[] =
      ['Enero', 'Enero 2da',
        'Febrero', 'Febrero 2da',
        'Marzo', 'Marzo 2da',
        'Abril', 'Abril 2da',
        'Mayo', 'Mayo 2da',
        'Junio', 'Junio 2da',
        'Julio', 'Julio 2da',
        'Agosto', 'Agosto 2da',
        'Septiembre', 'Septiembre 2da',
        'Octubre', 'Octubre 2da',
        'Noviembre', 'Noviembre 2da',
        'Diciembre', 'Diciembre 2da'];

    return scaleOfYear;
  }
  sumTotal(orders: Order[]): number {
    return orders.reduce((sum, current) => sum += current.total, 0);
  }
  sumQuantity(orders: Order[]): number {
    return orders.length;
  }
  filterOrders(start: number, end: number) {
    return this.orders.filter(o => o.updatedAt >= start && o.updatedAt <= end && o.status == 'servido');
  }
}
