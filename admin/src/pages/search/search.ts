import { TableMovementsProvider } from './../../providers/tableMovements/tableMovements';
import { Component } from '@angular/core';
import { NavController, NavParams, Events, ModalController } from 'ionic-angular';
import { TableOpeningFamily } from '../../models/tableOpeningFamily';
import { ModalRestoActivityPage } from '../modalRestoActivity/modalRestoActivity';
import { OrderPage } from '../order/order';
import { MatSnackBar } from '@angular/material';

@Component({
  selector: 'page-search',
  templateUrl: 'search.html',
})
export class SearchPage {

  hours: any[];
  fromHour: number;
  toHour: number;
  hour: boolean;
  dateFrom: Date;
  dateTo: Date;
  tablesCollectionFamily: Array<TableOpeningFamily>;
  until: boolean;
  waiting: boolean;

  constructor(public navCtrl: NavController, public navParams: NavParams, public tableMovementsProvider: TableMovementsProvider,
    public events: Events, public nav: NavController, public modalCtrl: ModalController, public snackBar: MatSnackBar) {

    this.init();
  }

  init() {
    this.fillHours();
    this.tablesCollectionFamily = [];
  }
  fillHours() {
    this.hours = [];
    for (let i = 0; i < 24; i++)
      this.hours.push({ text: i + ':00', value: i });
  }
  hourChange(event) {
    this.fromHour = event.value;
    if (!this.toHour)
      this.toHour = this.fromHour + 1;
  }
  clean() {
    this.tablesCollectionFamily = [];
  }
  search() {

    this.waiting = true;

    try {
      if (this.until) {
        if (this.hour) {

          if (!this.dateFrom || !this.dateTo || !this.fromHour || !this.toHour)
            throw "Debe selecionar una fecha y hora";

          this.dateFrom.setHours(this.fromHour);
          this.dateTo.setHours(this.toHour);
        }
        else {

          if (!this.dateFrom || !this.dateTo)
            throw "Debe selecionar una fecha";

          this.dateFrom.setHours(0, 0, 0, 0);
          this.dateTo.setHours(23, 59, 59, 999);
        }
      } else {
        this.dateTo = new Date(this.dateFrom);
        if (this.hour) {

          if (!this.dateFrom || !this.dateTo || !this.fromHour || !this.toHour)
            throw "Debe selecionar una fecha y hora";

          this.dateFrom.setHours(this.fromHour, 0, 0, 0);
          this.dateTo.setHours(this.toHour, 0, 0, 0);

        } else {

          if (!this.dateFrom || !this.dateTo)
            throw "Debe selecionar una fecha";

          this.dateFrom.setHours(0, 0, 0, 0);
          this.dateTo.setHours(23, 59, 59, 999);
        }
      }

      this.tableMovementsProvider.getTableMovementsByDates(this.dateFrom.getTime(), this.dateTo.getTime()).then(tables => {

        this.tablesCollectionFamily = tables;
        this.waiting = false;

        if (this.tablesCollectionFamily.length == 0)
          this.snackBar.open("No se encontraron resultados", 'OK', { duration: 3000 });

      });

    } catch (error) {
      this.snackBar.open(error, 'OK');
      this.waiting = false;
    }
  }
  async viewMovement(movement: TableOpeningFamily) {
    this.tableMovementsProvider.getTableMovementsFromFamily(movement);
    this.events.subscribe('GotAllTableMovementsFromFamily', (family) => {
      let modal = this.modalCtrl.create(ModalRestoActivityPage, { tableOpeningFamily: family });
      modal.onDidDismiss(data => {
        if (data != null) {
          if (data.goToOrders == true) {
            this.nav.setRoot(OrderPage, { 'order': data.order });
          }
        }
      });
      modal.present();
      this.events.unsubscribe('GotAllTableMovementsFromFamily');
    });
  }
}
