import { TableMovementsProvider } from './../../providers/tableMovements/tableMovements';
import { Component } from '@angular/core';
import { NavController, NavParams, Events, ModalController } from 'ionic-angular';
import { TableOpeningFamily } from '../../models/tableOpeningFamily';
import { ModalRestoActivityPage } from '../modalRestoActivity/modalRestoActivity';
import { OrderPage } from '../order/order';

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

  constructor(public navCtrl: NavController, public navParams: NavParams, public tableMovementsProvider: TableMovementsProvider,
    public events: Events, public nav: NavController, public modalCtrl: ModalController) {

    // this.tablesCollectionFamily = tableMovementsProvider.getFamilyInitiated();
    // events.subscribe('LoadedAllTableMovements', (movements) => {
    //   this.tablesCollectionFamily = movements;
    //   events.unsubscribe('LoadedAllTableMovements');
    // });

    this.init();
  }

  init() {
    this.fillHours();
  }
  fillHours() {
    this.hours = [];
    for (let i = 0; i < 24; i++)
      this.hours.push({ text: i + ':00', value: i });
  }
  // inputDate(event) {
  //   this.dateFrom = event;
  //   if (!this.dateTo)
  //     this.dateTo = this.dateFrom;
  // }
  hourChange(event) {
    this.fromHour = event.value;
    if (!this.toHour)
      this.toHour = this.fromHour + 1;
  }
  search() {

    if (this.hour && this.toHour && this.fromHour) {
      this.dateFrom.setHours(this.fromHour);
      this.dateTo.setHours(this.toHour);
    } else {
      this.dateFrom.setHours(0);
      this.dateTo.setHours(0);
    }

    console.log(this.fromHour);
    console.log(this.toHour);


    console.log(this.dateFrom);
    console.log(this.dateTo);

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
