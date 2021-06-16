import { Component } from '@angular/core';
import { NavController, NavParams, ModalController, ViewController, Events } from 'ionic-angular';
import { GeneralProvider } from '../../providers/API/general/general';
import { LoadingProvider } from '../../providers/loading/loading';
import moment from 'moment';
import { CalendarModalOptions, CalendarModal } from 'ion2-calendar';
import { UserProvider } from '../../providers/user/user';
import { TableMovementsProvider } from '../../providers/tableMovements/tableMovements';
import swal from 'sweetalert2';
import printJS from 'print-js';
import { MatTableDataSource } from '@angular/material';
import { OrderProvider } from '../../providers/order/order';
import { Order } from '../../models/order';
import { orderType, orderStatus } from '../../app/enums';
import { Payment } from '../../models/payment';
import { PaymentProvider } from '../../providers/payment/payment';
import { MethodEnum, TypeEnum } from '../../providers/API/model/PaymentDto';

declare const require: any;
const jsPDF = require('jspdf');
require('jspdf-autotable');

@Component({
  selector: 'page-reports',
  templateUrl: 'reports.html',
})
export class ReportsPage {

  store;

  reportType = "pagos";
  reportQty = -1;
  factStatus: number;

  selectedDate: string;
  selectedDate2: string;
  desde: moment.Moment;
  hasta: moment.Moment;

  waiterReportType = 0;
  listOfWaiters = [];
  waiter;
  typeReportFilter = 0;

  waitersTables = [];
  consumptions: Order[] = [];

  isReportLoaded = false;

  dataSource: MatTableDataSource<any>;
  dataSourceConsumptions: MatTableDataSource<Order>;
  dataSourcePayments: MatTableDataSource<Payment>;
  displayedTableColumns = ['Number', 'Occurrences', 'TotalPaid', 'Tip', 'Movements'];
  displayedConsumptionsColumns = ['Type', 'Status', 'TotalPaid', 'Date'];
  displayedPaymentsColumns = ['PaymentId', 'Date', 'Email', 'TransactionAmount', 'CardBrand', 'PaymentType']
  displayedWaiterColumns = ['Waiter', 'Tip', 'Occurrences', 'Movements'];
  consumptionType: string;
  orderStatusFilter: string;
  totalConsumptions: number;
  totalFacturado: number;
  payments: any;
  factPayType:any;

  constructor(public navCtrl: NavController, public navParams: NavParams, public generalProvider: GeneralProvider,
    public userProvider: UserProvider, public modalCtrl: ModalController, public viewCtrl: ViewController,
    public events: Events, public loadingProvider: LoadingProvider, public tableProvider: TableMovementsProvider,
    public orderProvider: OrderProvider, public paymentProvider: PaymentProvider) {
    this.store = navParams.get('store');
  }

  async getReport() {
    this.loadingProvider.present('cargando...');
    switch (this.reportType) {
      case "consumos": {
        this.totalConsumptions = 0;
        this.waitersTables = [];
        if (!this.desde && !this.hasta)
          this.consumptions = await this.filterByPeriod();
        else
          this.consumptions = await this.filterByDates(this.reportType);
        this.consumptions = this.filterByConsumptionType(this.consumptions);
        this.consumptions = this.filterByConsumptionStatus(this.consumptions);
        for (let i = 0; i < this.consumptions.length; i++) {
          const consumption = this.consumptions[i];
          if (consumption.status != orderStatus.Cancelado)
            this.totalConsumptions += consumption.total
        }
        this.consumptions = this.consumptions.sort((a, b) => {
          if (a.orderDate < b.orderDate)
            return 1;
          if (a.orderDate > b.orderDate)
            return -1;
          return 0;
        });
        if (this.reportQty != -1 && this.consumptions.length > this.reportQty)
          this.consumptions = this.consumptions.slice(0, this.reportQty);
        this.dataSourceConsumptions = new MatTableDataSource(this.consumptions);
        this.loadingProvider.dismiss();
        break;
      }
      case "stock": {
        //esperando endpoint
        this.consumptions = [];
        this.waitersTables = [];
        break;
      }
      case "personal": {
        let tables = null;
        this.waitersTables = [];
        this.consumptions = [];
        if (this.waiterReportType == 0) {
          if (this.waiter) {
            tables = await this.filterByDates(this.reportType);
            if (this.reportQty != -1 && tables.length > this.reportQty)
              tables = tables.slice(0, this.reportQty);
            this.createListTablesFromWaiter(tables);
          } else {
            swal({
              title: 'Error',
              titleText: 'Debe seleccionar un mozo',
              type: 'error'
            });
          }
        } else if (this.waiterReportType == 1) {
          let tables = await this.filterByPeriod();
          if (this.reportQty != -1 && tables.length > this.reportQty)
            tables = tables.slice(0, this.reportQty);
          tables = tables.filter(t => t.waiter)
          this.createListTableForTips(tables);
        }
        this.dataSource = new MatTableDataSource(this.waitersTables);
        this.loadingProvider.dismiss();
        break;
      }
      case "facturados":
        if(!this.desde || !this.hasta){
          this.loadingProvider.dismiss();
          return swal({ title: 'Error', text: 'Fechas no ingresadas o invalidas', type: 'error' });
        }
        this.totalFacturado = 0;
        let from = moment(this.desde).toDate();
        let to = moment(this.hasta).toDate();
        let data = {storeId: this.store.id, from: from, to: to, status: 1};
        this.payments = await this.paymentProvider.getPaymentsByStore(data);
        switch(this.factPayType){
          case '0':
            this.payments = this.payments.filter((p=>{return p.Method == MethodEnum.CASH}))
            break;
          case '1':
            this.payments = this.payments.filter((p=>{return p.Method == MethodEnum.COUPON}))
            break;
          case '2':
            this.payments = this.payments.filter((p=>{return p.Method == MethodEnum.CREDIT_CARD || p.Method == MethodEnum.DEBIT_CARD}))
            break;
        }
        switch(this.consumptionType){
          case '0':
            this.payments = this.payments.filter((p=>{return p.Type == TypeEnum.TAKE_AWAY}));
            break;
          case '1':
            this.payments = this.payments.filter((p=>{return p.Type == TypeEnum.TABLE_OPENING}));
            break;
          case '2':
            this.payments = this.payments.filter((p=>{return p.Type == TypeEnum.BOOKING}));
            break;
          case '3':
            this.payments = this.payments.filter((p=>{return p.Type == TypeEnum.DEUDA}));
            break;
        }
        for (let i = 0; i < this.payments.length; i++) {
          const payment = this.payments[i];
          if(payment.TransactionAmount)
            this.totalFacturado += payment.TransactionAmount;
        }
        this.dataSourcePayments = new MatTableDataSource(this.payments);
        this.loadingProvider.dismiss();
        break;
    }
    this.isReportLoaded = true;
  }

  async filterByDates(type) {
    let data = [];
    if (!this.desde && !this.hasta) {
      if (type == 'personal')
        data = await this.tableProvider.getTableMovementsFromWaiter(this.waiter.id, null, null);
    }
    else {
      let from = this.desde.format('YYYY-MM-DD HH:mm');
      let to = this.hasta.add(23.99, 'hours').format('YYYY-MM-DD HH:mm')
      if (type == 'personal')
        data = await this.tableProvider.getTableMovementsFromWaiter(this.waiter.id, from, to);
      else
        data = await this.orderProvider.getAllOrders(from, to);
    }
    return data;
  }

  private createListTableForTips(tables) {
    tables.forEach(table => {
      if (table.waiter) {
        if (!table.propina) table.propina = 0;
        let instance = this.waitersTables.find(t => t.waiter == table.waiter.name);
        if (!instance) {
          this.waitersTables.push({ 'waiter': table.waiter.name, 'tip': table.propina, 'occurrences': 1, 'totalPaid': (table.totalPaidByClient ? table.totalPaidByClient : 0), 'forTipTotal': (table.totalToPay ? table.totalToPay : 0) });
        } else {
          this.waitersTables = this.waitersTables.filter(t => t.waiter != instance.waiter);
          instance.tip += table.propina;
          instance.totalPaid += (table.totalPaidByClient ? table.totalPaidByClient : 0);
          instance.forTipTotal += (table.totalToPay ? table.totalToPay : 0);
          instance.occurrences++;
          this.waitersTables.push(instance);
        }
      }
    });
  }

  private async filterByPeriod() {
    let data = null;
    let startDay = moment(moment.now()).format('YYYY-MM-DD' + ' 00:00');
    let startMonth = moment(moment.now()).subtract(1, 'month').format('YYYY-MM-DD');
    let startQuin = moment(moment.now()).subtract(15, 'days').format('YYYY-MM-DD');
    let end = moment(startDay).add(23.99, 'hours').format('YYYY-MM-DD HH:mm');
    if (this.typeReportFilter == 0)
      data = this.reportType == 'personal' ? await this.tableProvider.getAllTableMovements(startDay, end) :
        (this.reportType == 'consumos' ? await this.orderProvider.getAllOrders(startDay, end) : null);
    else if (this.typeReportFilter == 1)
      data = this.reportType == 'personal' ? await this.tableProvider.getAllTableMovements(startQuin, end) :
        (this.reportType == 'consumos' ? await this.orderProvider.getAllOrders(startMonth, end) : null);
    else
      data = this.reportType == 'personal' ? await this.tableProvider.getAllTableMovements() :
        (this.reportType == 'consumos' ? await this.orderProvider.getAllOrders() : null);
    return data;
  }

  private filterByConsumptionType(data: Order[]) {
    if (this.consumptionType && this.consumptionType != "-1")
      data = data.filter(d => { return d.orderType == this.consumptionType })
    return data;
  }

  private filterByConsumptionStatus(data: Order[]) {
    switch (this.orderStatusFilter) {
      case "0":
        data = data.filter(d => { return d.status == orderStatus.Cancelado });
        break;
      case "1":
        data = data.filter(d => { return d.status == orderStatus.Pendiente });
        break;
      case "2":
        data = data.filter(d => { return d.status == orderStatus.Aceptado || d.status == orderStatus.Preparando });
        break;
      case "3":
        data = data.filter(d => { return d.status == orderStatus.Servido || d.status == orderStatus.Pronto });
        break;
    }
    return data;
  }

  private createListTablesFromWaiter(tables) {
    tables.forEach(table => {
      let instance = this.waitersTables.find(t => t.number == table.tableNumberId);
      if (!instance) {
        this.waitersTables.push({ 'numberToShow': table.tableNumberToShow, 'number': table.tableNumberId, 'occurrences': 1, 'totalPaid': table.totalPaidByClient, 'tip': table.propina });
      } else {
        this.waitersTables = this.waitersTables.filter(t => t.number != instance.number);
        instance.occurrences++;
        instance.totalPaid += table.totalPaidByClient;
        instance.tip += table.propina;
        this.waitersTables.push(instance);
      }
    });
  }

  async getWaiters() {
    this.waitersTables = [];
    if (this.reportType == "personal" && this.waiterReportType == 0) {
      let waiters: any = await this.userProvider.getWaitersOnce(this.store.id);
      if (!waiters || waiters.length <= 0) {
        swal({
          title: 'Error',
          titleText: 'El restonar no tiene mozos registrados',
          type: 'error'
        });
        this.reportType = "pagos";
      } else {
        this.listOfWaiters = waiters;
        this.waiter = this.listOfWaiters[0];
        this.getReport();
      }
    } else {
    }
  }

  defaultReport() {
    this.waitersTables = [];
    this.isReportLoaded = false;
  }

  openCalendar() {
    let firstDayOfYear = this.generalProvider.getCalculatedTime().subtract(1, 'y');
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
        this.selectedDate = moment(date.from.string).format('DD/MM/YYYY, h:mm:ss');
        this.selectedDate2 = moment(date.to.string).format('DD/MM/YYYY, h:mm:ss');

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
    let columns = [];
    let rows = [];
    let documentName;
    let doc;
    switch (this.reportType) {
      case "consumos": {
        if (this.consumptions && this.consumptions.length > 0) {
          ({ documentName, doc, columns } = this.createConsumptionsPDF(columns, rows));
          if (columns && columns.length != 0 && rows && rows.length != 0 && documentName != '') {
            doc.autoTable(columns, rows);
            doc.save(documentName);
          }
        }
        else {
          swal({
            title: 'Error',
            titleText: 'No hay datos',
            type: 'error'
          });
        }
        break;
      }
      case "stock": {
        //stock
        break;
      }
      case "personal": {
        if (this.waitersTables && this.waitersTables.length > 0) {
          ({ documentName, doc, columns } = this.createPersonalPDF(columns, rows));

          if (columns && columns.length != 0 && rows && rows.length != 0 && documentName != '') {
            doc.autoTable(columns, rows);
            doc.save(documentName);
          }
        }
        else {
          swal({
            title: 'Error',
            titleText: 'No hay datos',
            type: 'error'
          });
        }
      }
      case "facturados": {
        if(this.payments && this.payments.length > 0){
          ({ documentName, doc, columns } = this.createFactPDF(columns, rows));
          if(columns && columns.length != 0 && rows && rows.length != 0 && documentName != ''){
            doc.autoTable(columns, rows);
            doc.save(documentName);
          }
        }
        else{
          swal({
            title: 'Error',
            titleText: 'No hay datos',
            type: 'error'
          });
        }
      }
    }
  }

  async generatePersonalMovementsPDF() {
    let columns = [];
    let rows = [];
    let documentName;
    let doc;
    ({ documentName, doc, columns } = await this.createPersonalMovementsPDF(columns, rows));
    if (columns && columns.length != 0 && rows && rows.length != 0 && documentName != '') {
      doc.autoTable(columns, rows);
      doc.save(documentName);
    }
    else {
      swal({
        title: 'No hay datos para generar',
        type: 'error'
      })
    }
  }

  private createPersonalPDF(columns: any[], rows: any[]) {
    let documentName = '';
    if (this.waitersTables && this.waitersTables.length != 0) {
      var doc = new jsPDF('p', 'pt');
      if (this.waiterReportType == 0) {
        if (this.waiter) {
          documentName = 'MesasPorMozo.pdf';
          columns = this.createTablesFromWaiter(columns, rows);
        }
        else {
          swal({
            title: 'Error',
            titleText: 'Debe seleccionar un mozo',
            type: 'error'
          });
        }
      } else if (this.waiterReportType == 1) {
        documentName = 'PropinasPorMozos.pdf';
        columns = this.createTableForTips(columns, rows);
      }
    } else {
      swal({
        title: 'Error',
        titleText: 'No hay datos',
        type: 'error'
      });
    }
    return { documentName, doc, columns };
  }

  private createFactPDF(columns: any[], rows: any[]) {
    let documentName = 'Pagos a facturar.pdf';
    if(this.payments && this.payments.length > 0){
      var doc = new jsPDF('p', 'pt');
      columns = this.createTableForFact(columns, rows);
    }
    return { documentName, doc, columns };
  }

  private createConsumptionsPDF(columns: any[], rows: any[]) {
    let doc = new jsPDF('p', 'pt');
    let documentName = 'Consumos.pdf'
    columns = this.createTableForConsumptions(columns, rows);

    return { documentName, doc, columns };
  }

  private async createPersonalMovementsPDF(columns: any[], rows: any[]) {
    let documentName = 'MovimientosPersonal.pdf';
    let doc = new jsPDF('p', 'pt');
    columns = await this.createTableForWaiterMovements(columns, rows);

    return { documentName, doc, columns };
  }

  private createTablesFromWaiter(columns: any[], rows: any[]) {
    columns = [
      {
        title: "Número",
        dataKey: "number"
      },
      {
        title: "Ocurrencias",
        dataKey: "occurrences"
      },
      {
        title: "Consumo en mesa",
        dataKey: "totalPaid"
      },
      {
        title: "Propina acumulada",
        dataKey: "tip"
      },
    ];

    this.waitersTables.forEach(element => {
      let tip = element.tip.toFixed(2)
      rows.push({
        "number": element.number,
        "occurrences": element.occurrences,
        "totalPaid": element.totalPaid,
        "tip": element.tip.toFixed(2)
      });
    });
    return columns;
  }

  private createTableForTips(columns: any[], rows: any[]) {
    columns = [
      {
        title: "Mozo",
        dataKey: "waiter"
      },
      {
        title: "Propina",
        dataKey: "tip"
      },
      {
        title: "Aperturas de mesa",
        dataKey: "occurrences"
      }
    ];
    for (let i = 0; i < this.waitersTables.length; i++) {
      const element = this.waitersTables[i];
      let tip = Number(element.tip).toFixed(2);
      rows.push({
        "waiter": element.waiter,
        "tip": "$" + tip,
        "occurrences": element.occurrences
      });
    }
    return columns;
  }

  private createTableForFact(columns: any[], rows: any[]){
    columns = [
      {
        title: "Id",
        dataKey: "paymentId",
      },
      {
        title: "Fecha",
        dataKey: "date"
      },
      {
        title: "Email",
        dataKey: "email"
      },
      {
        title: "Monto de Transaccion",
        dataKey: "tranAmount"
      },
      {
        title: "Metodo de Pago",
        dataKey: "payMethod"
      },
      {
        title: "Tipo de Pago",
        dataKey: "paymentType"
      }
    ];

    this.payments.forEach((payment)=>{
      rows.push({
        "paymentId": payment.PaymentId,
        "date": payment.DateCreated,
        "email": payment.User.Email,
        "tranAmount": payment.TransactionAmount,
        "payMethod": payment.MethodName + " " + payment.CardBrand,
        "paymentType": payment.TypeName
      });
    });
    return columns;
  }

  private createTableForConsumptions(columns: any[], rows: any[]) {
    columns = [
      {
        title: "Tipo",
        dataKey: "type"
      },
      {
        title: "Estado",
        dataKey: "status"
      },
      {
        title: "Pago Total",
        dataKey: "totalPay"
      },
      {
        title: "Fecha",
        dataKey: "date"
      }
    ];

    this.consumptions.forEach(element => {
      rows.push({
        "type": element.orderType,
        "status": element.status,
        "totalPay": element.total,
        "date": element.orderDate
      });
    });
    return columns;
  }

  private async createTableForWaiterMovements(columns: any[], rows: any[]) {
    let addedWaiter = [];
    let totalPropina = 0;
    let waiterMovements = null;
    columns = [
      {
        title: "Mozo",
        dataKey: "waiter"
      },
      {
        title: "Mesa",
        dataKey: "table"
      },
      {
        title: "Consumo",
        dataKey: "consumption"
      },
      {
        title: "Propina Mesa",
        dataKey: "tipTable"
      },
      {
        title: "Fecha",
        dataKey: "date"
      },
      {
        title: "Total Propina",
        dataKey: "total"
      }
    ];
    for (let i = 0; i < this.listOfWaiters.length; i++) {
      totalPropina = 0;
      const waiter = this.listOfWaiters[i];
      if (!addedWaiter.find(w => { return w.id == waiter.id })) {
        addedWaiter.push(waiter);
        rows.push({
          "waiter": waiter.name,
          "table": "-",
          "consumption": "-",
          "tipTable": "-",
          "date": "-",
          "total": "-"
        });
      }
      if (this.typeReportFilter == 0) {
        let start = moment(moment.now()).format('YYYY-MM-DD' + ' 00:00');
        let end = moment(start).add(23.99, 'hours').format('YYYY-MM-DD HH:mm');
        waiterMovements = await this.tableProvider.getTableMovementsFromWaiter(waiter.id, start, end);
      }
      else if (this.typeReportFilter == 1) {
        let start = moment(moment.now()).subtract(1, 'month').format('YYYY-MM-DD' + ' 00:00');
        let end = moment(moment(moment.now()).format('YYYY-MM-DD' + ' 00:00')).add(23.99, 'hours').format('YYYY-MM-DD HH:mm');
        waiterMovements = await this.tableProvider.getTableMovementsFromWaiter(waiter.id, start, end);
      }
      else {
        waiterMovements = await this.tableProvider.getTableMovementsFromWaiter(waiter.id);
      }
      if (waiterMovements.length == 0) {
        return null;
      }
      for (let n = 0; n < waiterMovements.length; n++) {
        const movement = waiterMovements[n];
        totalPropina += movement.propina
        rows.push({
          "waiter": "-",
          "table": movement.tableNumberToShow,
          "consumption": movement.totalPaidByClient,
          "tipTable": movement.propina.toFixed(2),
          "date": movement.openedAt,
          "total": "-"
        })
      }
      rows.push({
        "waiter": "-",
        "table": "-",
        "consumption": "-",
        "tipTable": "-",
        "date": "-",
        "total": totalPropina.toFixed(2)
      })
    }
    return columns;
  }

  print() {
    var columns = [];
    var rows = [];
    let documentName = '';
    var doc;
    if (this.reportType == 'personal')
      ({ documentName, doc, columns } = this.createPersonalPDF(columns, rows));
    else if (this.reportType == 'consumos')
      ({ documentName, doc, columns } = this.createConsumptionsPDF(columns, rows));
    if (columns && columns.length != 0 && rows && rows.length != 0 && documentName != '') {
      var jsonRows = JSON.parse(JSON.stringify(rows))
      let properties = [];
      if (documentName == 'MesasPorMozo.pdf') {
        properties.push(
          { field: 'number', displayName: 'Numero' },
          { field: 'occurrences', displayName: 'Ocurrencias' },
          { field: 'totalPaid', displayName: 'Consumo en mesa' },
          { field: 'tip', displayName: 'Propina acumulada' }
        );
      } else if (documentName == 'PropinasPorMozos.pdf') {
        properties.push(
          { field: 'waiter', displayName: 'Mozo' },
          { field: 'tip', displayName: 'Propina' },
          { field: 'occurrences', displayName: 'Aperturas de mesa' }
        );
      }
      else if (documentName == 'Consumos.pdf') {
        properties.push(
          { field: 'type', displayName: 'Tipo' },
          { field: 'status', displayName: 'Estado' },
          { field: 'totalPay', displayName: 'Pago Total' },
          { field: 'date', displayName: 'Fecha' }
        )
      }
      printJS({
        printable: jsonRows,
        type: 'json',
        properties: properties,
        gridHeaderStyle: 'color: black;  border: 2px solid black',
        gridStyle: 'border: 2px solid black;',
        style: '.custom-h3 { color: red; }'
      });
    }
  }

  async showWaiterMovements(waiter) {
    this.loadingProvider.present("Cargando movimientos");
    let tables = null;
    tables = await this.filterByPeriod();
    tables = tables.filter(t => t.waiter && t.waiter.name == waiter);
    this.showWaiterDetail(tables);
    this.loadingProvider.dismiss();
  }

  showWaiterDetail(tables) {
    let html = '<table class="items-table"><tr><th>Mesa</th><th>Consumo</th><th>Propina</th><th>Fecha</th></tr>';
    for (const table of tables) {
      html += `<tr>
                <td>${table.tableNumberId}</td>
                <td>$ ${table.totalPaidByClient ? table.totalPaidByClient : 0}</td>
                <td>$ ${table.propina ? table.propina : 0}</td>
                <td>${table.openedAt}</td>
              </tr>`
    }
    html += '</table>';
    swal({
      html: html,
      width: 450,
      title: 'Detalle',
      confirmButtonClass: 'swal-ok'
    });
  }

  async showTableMovements(tableNumber, tableNumberToShow) {
    this.loadingProvider.present("Cargando movimientos");
    let tables = null;
    tables = await this.filterByDates(this.reportType);
    tables = tables.filter(t => t.tableNumberId == tableNumber);
    this.showTableDetail(tables, tableNumberToShow);
    this.loadingProvider.dismiss();
  }

  showTableDetail(tables, tableNumber) {
    let html = '<table class="items-table"><tr><th>Consumo</th><th>Propina</th><th>Fecha</th></tr>';
    for (const table of tables) {
      html += `<tr>
                <td>$ ${table.totalPaidByClient ? table.totalPaidByClient : 0}</td>
                <td>$ ${table.propina ? table.propina : 0}</td>
                <td>${table.openedAt}</td>
              </tr>`
    }
    html += '</table>';
    swal({
      html: html,
      width: 450,
      title: 'Mesa ' + tableNumber,
      confirmButtonClass: 'swal-ok'
    });
  }
} 