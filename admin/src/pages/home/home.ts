import { Component, ElementRef, ViewChild } from '@angular/core';
import { Chart } from 'chart.js';
import {
  Events,
  IonicPage,
  MenuController,
  ModalController,
  Nav,
} from 'ionic-angular';
import moment from 'moment';
import { Subscription } from 'rxjs';
import { InfoToFinances } from '../../models/infoToFinances';
import { Order } from '../../models/order';
import { Store } from '../../models/store';
import { GeneralProvider } from '../../providers/API/general/general';
import { MessagesProvider } from '../../providers/messages/messages';
import { NotificationBadgesProvider } from '../../providers/notificationBadges/notificationBadges';
import { ReportProvider } from '../../providers/report/report';
import { StoreProvider } from '../../providers/store/store';
import { UserProvider } from '../../providers/user/user';
import { ModalmessagesPage } from '../modalmessages/modalmessages';
import { ReportsPage } from '../reports/reports';
import { LoadingProvider } from './../../providers/loading/loading';

export enum GRAPH_TYPE {
  ORDERS,
  MONEY,
}

@IonicPage()
@Component({
  selector: 'page-home',
  templateUrl: 'home.html',
})
export class HomePage {
  @ViewChild('barCanvas') barCanvas: ElementRef;

  chartTitle: string;
  typeGraph: string;
  scalesGraph: string;
  barChartOptions: any = {
    scaleShowVerticalLines: true,
    responsive: true,
  };
  barChartType: string = 'bar';
  barChartLegend: boolean = false;
  barChartLabels: string[];
  barChartData: any[];
  today: number = 0;
  thisMonth: number = 0;
  thisYear: number = 0;
  pendiente: number = 0;
  preparando: number = 0;
  servido: number = 0;
  cancelado: number = 0;
  total: number = 0;
  pinMenu: boolean;
  orders: Array<Order>;
  infoToFinances: InfoToFinances;
  barChart: Chart;
  messageBadge: number = 0;
  store: Store;
  allBadges: any;
  subscriptionsArray: Array<Subscription> = [];

  constructor(
    public reportProvider: ReportProvider,
    public events: Events,
    private nav: Nav,
    public userProvider: UserProvider,
    private generalProvider: GeneralProvider,
    private loading: LoadingProvider,
    public menu: MenuController,
    private storeProvider: StoreProvider,
    public notificationsBadgesProvider: NotificationBadgesProvider,
    public messagesProvider: MessagesProvider,
    public modalCtrl: ModalController
  ) {
    this.getFinanceDataGraphics();
    this.scalesGraph = 'year';
    this.typeGraph = 'money';

    let sub = this.notificationsBadgesProvider
      .getAllBadges()
      .subscribe((badges) => (this.allBadges = badges));
    this.subscriptionsArray.push(sub);
    this.getNewMessages();

    this.pinMenu = this.userProvider.getPinUnPin();
    this.events.subscribe('pinUnPin', (value) => {
      this.pinMenu = value;
    });
    this.store = this.storeProvider.getCurrent();
    this.reportProvider.getReport().subscribe((res) => {
      let report: any = res;
      this.orders = report.orders;
    });
  }

  getFinanceDataGraphics() {
    this.generalProvider
      .getFinanceDataGraphics()
      .then((payments) => {
        this.infoToFinances = payments as InfoToFinances;
        this.cancelado = 0;
        this.servido = 0;
        this.preparando = 0;
        this.pendiente = 0;
        this.today = 0;
        this.thisMonth = 0;
        this.thisYear = 0;
        this.total = 0;
        //* Todo en 0 para que no se sobrescriba
        this.total = Math.round(this.infoToFinances.Total);
        this.pendiente = Math.round(this.infoToFinances.OrdersPending);
        this.cancelado = Math.round(this.infoToFinances.OrdersCanceled);
        this.preparando = Math.round(this.infoToFinances.OrdersPreparing);
        this.servido = Math.round(this.infoToFinances.OrdersServed);
        this.infoToFinances.AmountsPerDay.forEach((element) => {
          this.today += Math.round(element.Total);
        });
        this.infoToFinances.AmountsPerMonth.forEach((element) => {
          this.thisMonth += Math.round(element.Total);
        });
        this.infoToFinances.AmountsPerYear.forEach(
          (element) => (this.thisYear += Math.round(element.Total))
        );
        this.refreshChart();
      })
      .catch((e) => {
        console.error(e);
      });
  }

  creatingData(
    DataSet: any[],
    type: 'Total' | 'Orders',
    scale: 'Hora' | 'Day' | 'Quincena'
  ) {
    this.clean();
    let label = [];
    let data = [];

    if (scale == 'Day') {
      for (
        let i = 0;
        i < this.generalProvider.getCalculatedTime().daysInMonth();
        i++
      )
        data[i] = 0;
      if (DataSet != null || DataSet != undefined) {
        for (let i = 0; i < DataSet.length; i++) {
          let idx = DataSet[i][scale].split('T')[0].split('-')[2];
          idx = Number.parseInt(idx);
          data[idx - 1] = DataSet[i][type];
        }
      }
      let year = this.generalProvider.getCalculatedTime().year();
      let month = this.generalProvider.getCalculatedTime().month() + 1;

      for (
        let i = 1;
        i <= this.generalProvider.getCalculatedTime().daysInMonth();
        i++
      )
        label.push(year + '-' + month + '-' + i);

      this.barChartLabels = label;
      if (type == 'Total') this.barChartData = [{ data: data, label: '$' }];
      else this.barChartData = [{ data: data, label: 'Cantidad' }];
    }

    if (scale == 'Hora') {
      for (let i = 0; i < 24; i++) {
        data[i] = 0;
        label[i] = i + ':00';
      }
      if (DataSet != null || DataSet != undefined) {
        for (let i = 0; i < DataSet.length; i++) {
          let idx = Number.parseInt(DataSet[i][scale]);
          data[idx] = DataSet[i][type];
        }
      }
      this.barChartLabels = label;
      if (type == 'Total') this.barChartData = [{ data: data, label: '$' }];
      else this.barChartData = [{ data: data, label: 'Cantidad' }];
    }

    if (scale == 'Quincena') {
      label = [
        '2020-01-01',
        '2020-01-15',
        '2020-02-01',
        '2020-02-31',
        '2020-03-01',
        '2020-03-15',
        '2020-04-01',
        '2020-04-15',
        '2020-05-01',
        '2020-05-15',
        '2020-06-01',
        '2020-06-15',
        '2020-07-01',
        '2020-07-15',
        '2020-08-01',
        '2020-08-15',
        '2020-09-01',
        '2020-09-15',
        '2020-10-01',
        '2020-10-15',
        '2020-11-01',
        '2020-11-15',
        '2020-12-01',
        '2020-12-15',
      ];

      for (let i = 0; i < 24; i++) {
        let labelsplit = label[i].split('-');
        label[i] =
          this.generalProvider.getCalculatedTime().year() +
          '-' +
          labelsplit[1] +
          '-' +
          labelsplit[2];
      }

      for (let i = 0; i < 24; i++) data[i] = 0;
      if (DataSet != null || DataSet != undefined) {
        for (let i = 0; i < DataSet.length; i++) {
          let day = DataSet[i][scale].split('T')[0].split('-')[2];
          day = Number.parseInt(day);
          let month = DataSet[i][scale].split('T')[0].split('-')[1];
          month = Number.parseInt(month);
          let idx: number;
          if (day == 1) idx = month * 2 - 2;
          else idx = month * 2 - 1;
          data[idx] = DataSet[i][type];
        }
      }

      this.barChartLabels = label;
      if (type == 'Total') this.barChartData = [{ data: data, label: '$' }];
      else this.barChartData = [{ data: data, label: 'Cantidad' }];
    }

    if (this.barChart != undefined || this.barChart != null)
      this.barChart.destroy();

    this.barChart = new Chart(this.barCanvas.nativeElement, {
      type: this.barChartType,
      data: {
        labels: label,
        datasets:
          type == 'Total'
            ? [
                {
                  data: data,
                  label: '$',
                  borderColor: 'rgba(255, 99, 132, 1)',
                  backgroundColor: 'rgba(255, 99, 132, 0.2)',
                },
              ]
            : [
                {
                  data: data,
                  label: 'Cantidad',
                  borderColor: 'rgba(255, 99, 132, 1)',
                  backgroundColor: 'rgba(255, 99, 132, 0.2)',
                },
              ],
      },
      options: this.barChartOptions,
    });
  }

  refreshChart() {
    var localLocale = this.generalProvider.getCalculatedTime();
    moment.locale('es');
    localLocale.locale(false);

    if (this.scalesGraph == 'year' && this.typeGraph == 'money') {
      this.creatingData(
        this.infoToFinances.AmountsPerYear,
        'Total',
        'Quincena'
      );
      this.chartTitle = 'Ingresos por Año - ' + new Date().getFullYear();
    }
    if (this.scalesGraph == 'month' && this.typeGraph == 'money') {
      this.creatingData(this.infoToFinances.AmountsPerMonth, 'Total', 'Day');
      this.chartTitle = 'Ingresos por mes - ' + localLocale.format('MMMM');
    }
    if (this.scalesGraph == 'days' && this.typeGraph == 'money') {
      this.creatingData(this.infoToFinances.AmountsPerDay, 'Total', 'Hora');
      this.chartTitle =
        'Ingresos por día - ' + localLocale.format('dddd Do [de] MMMM');
    }
    if (this.scalesGraph == 'year' && this.typeGraph == 'quantity') {
      this.creatingData(
        this.infoToFinances.OrdersPerYear,
        'Orders',
        'Quincena'
      );
      this.chartTitle = 'Órdenes por año';
    }
    if (this.scalesGraph == 'month' && this.typeGraph == 'quantity') {
      this.creatingData(this.infoToFinances.OrdersPerMonth, 'Orders', 'Day');
      this.chartTitle = 'Órdenes por mes';
    }
    if (this.scalesGraph == 'days' && this.typeGraph == 'quantity') {
      this.creatingData(this.infoToFinances.OrdersPerDay, 'Orders', 'Hora');
      this.chartTitle = 'Órdenes por día';
    }
  }

  clean() {
    this.barChartLabels = [];
    this.barChartData = [];
  }

  openMenu() {
    this.menu.open();
  }

  getNewMessages() {
    let sub = this.messagesProvider
      .getNewMessages()
      .subscribe((m) => (this.messageBadge = m.length));
    this.subscriptionsArray.push(sub);
  }

  showMessages() {
    this.messagesProvider.readAll();
    this.messageBadge = 0;
    let modalMessages = this.modalCtrl.create(ModalmessagesPage);
    modalMessages.present();
  }

  goToInvoices() {
    return this.nav.push('InvoicesPage');
  }

  goToDiscounts() {
    return this.nav.push('DiscountsPage');
  }

  goToCoupons() {
    return this.nav.push('CouponsPage');
  }

  ionViewWillLeave() {
    this.subscriptionsArray.forEach((sub) => {
      if (sub) sub.unsubscribe();
    });
  }

  goToCardDetails() {
    return this.nav.push('FinancialPage');
  }

  goToReports() {
    return this.nav.push(ReportsPage, { store: this.store });
  }
}
