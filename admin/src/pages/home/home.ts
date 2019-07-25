import { SettingProvider } from './../../providers/setting/setting';
import { Component } from '@angular/core';
import { ReportProvider } from "../../providers/report/report";
import { OrderProvider } from "../../providers/order/order";
import { Order } from "../../models/order";
import { mercadoPago } from '../../app/app.module';


/*
 Generated class for the LoginPage page.

 See http://ionicframework.com/docs/v2/components/#navigation for more info on
 Ionic pages and navigation.
 */
@Component({
  selector: 'page-home',
  templateUrl: 'home.html',
})
export class HomePage {
  orders: Array<Order>;
  // daily report
  barChartOptions: any = {
    scaleShowVerticalLines: true,
    responsive: true,
    title: {
      display: true,
      text: 'Ventas Por Día'
    }
  };
  barChartLabels: string[] = ['Ventas Por Día'];
  barChartType: string = 'line';
  barChartLegend: boolean = false;
  barChartData: any[] = [
    { data: [] }
  ];

  // report by items
  pieChartLabels: string[] = [];
  pieChartData: number[] = [];
  pieChartType: string = 'pie';
  pieChartOptions: any = {
    title: {
      display: true,
      text: 'Popular items'
    }
  }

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

  constructor(public reportProvider: ReportProvider, public orderProvider: OrderProvider, public settingProvider: SettingProvider) {
    // get data from firebase
    orderProvider.all().subscribe(orders => {
      this.orders = orders;
    });

    this.reportProvider.all().subscribe(snapshot => {
      let byDate = reportProvider.getLastDays(snapshot, 7);

      this.barChartLabels = Object.keys(byDate).reverse();
      this.barChartData[0] = { data: Object.keys(byDate).map(val => byDate[val]).reverse() };

      this.today = reportProvider.getTotalToday(snapshot).total;
      this.thisMonth = reportProvider.getTotalThisMonth(snapshot).total;
      this.thisYear = reportProvider.getTotalThisYear(snapshot).total;

      // check if report is not empty
      if (snapshot && snapshot.order) {
        this.pendiente = snapshot.order.pendiente ? snapshot.order.pendiente : 0;
        this.preparando = snapshot.order.preparando ? snapshot.order.preparando : 0;
        this.servido = snapshot.order.servido ? snapshot.order.servido : 0;
        this.cancelado = snapshot.order.cancelado ? snapshot.order.cancelado : 0;

      }

      this.total = (snapshot && snapshot.sale && snapshot.sale.total) ? snapshot.sale.total : 0;
      this.avg = Math.round(this.total / this.servido);
    })

    // TODO report by most sale item
    this.settingProvider.checkBillingPermission(mercadoPago.store_id);
  }
}
