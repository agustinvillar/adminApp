import { Component } from '@angular/core';
import { Order } from "../../models/order";
import moment from 'moment';
import { Events, ModalController, Nav } from 'ionic-angular';
import { UserProvider } from '../../providers/user/user';
import { ModalPaymentsinfoPage } from '../modal-paymentsinfo/modal-paymentsinfo';
import { LoadingProvider } from '../../providers/loading/loading';
import {LoadingController, Loading } from 'ionic-angular';
import { GeneralProvider } from '../../providers/API/general/general';
import { InfoToFinances } from '../../models/InfoToFinances';
import { ModuleLoader } from 'ionic-angular/umd/util/module-loader';
import { ToastProvider } from '../../providers/toast/toast';
import { ReportProvider } from '../../providers/report/report';

export enum GRAPH_TYPE {
  ORDERS, MONEY
}

@Component({
  selector: 'page-home',
  templateUrl: 'home.html',
})
export class HomePage {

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
  orders : Array<Order>
  loader: Loading;
  infoToFinances: InfoToFinances;

  constructor(public reportProvider: ReportProvider, private modalCtrl : ModalController,
     public events: Events, private nav : Nav, public userProvider: UserProvider,
     private generalProvider : GeneralProvider, private loading : LoadingProvider,private loadingCtrl : LoadingController ) {
      this.generalProvider.getFinanceDataGraphics().then(graphics => {
       let modal = modalCtrl.create
        // this.graphicData = graphics;
        console.log('SDFSDFSFSFSDFFAAAAAA7FAFAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASDFSDF', graphics );
      }).catch(ex => {
        debugger;
        console.log(ex)
      })
    this.pinMenu = this.userProvider.getPinUnPin();
    this.events.subscribe("pinUnPin", value => {
      this.pinMenu = value;
    });

    this.init();
    this.refreshChart();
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
      this.loader.dismiss();
    }).catch(ex => {
      this.loader.dismiss();
      console.log(ex);
    })
  }
  
  init() {
    this.scalesGraph = 'days';
    this.typeGraph = 'money';
    this.scaleOfYear();
    this.refreshChart();
  }
  
  refreshChart() {
    this.getFinanceDataGraphics();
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
    this.loader.dismiss();
    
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

  LisOfPaymentsPage(){
    this.nav.push(ModalPaymentsinfoPage)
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
