import { TableMovementsProvider } from '../../providers/tableMovements/tableMovements';
import { Component } from '@angular/core';
import { NavController, NavParams, Events, ModalController, MenuController } from 'ionic-angular';
import { TableOpeningFamily } from '../../models/tableOpeningFamily';
import { ModalRestoActivityPage } from '../modalRestoActivity/modalRestoActivity';
import { ModalOrderPage } from '../modal-order/modal-order';
import Swal from 'sweetalert2';
import { UserProvider } from '../../providers/user/user';
import { LogProvider } from '../../providers/log/log';
import { GeneralProvider } from '../../providers/API/general/general';
import { StoreProvider } from '../../providers/store/store';
import { Store } from '../../models/store';
import moment from 'moment';

@Component({
  selector: 'page-search',
  templateUrl: 'search.html',
})
export class SearchPage {

  fromHour: number;
  toHour: number;
  hour: boolean;
  dateFrom: Date;
  dateTo: Date;
  tablesCollectionFamily: Array<TableOpeningFamily>;
  until: boolean;
  waiting: boolean;
  hasResults: boolean;
  minDateFrom: Date;
  maxDateFrom: Date;
  minDateTo: Date;
  maxDateTo: Date;
  fromHours: any;
  toHours: any;
  pinMenu: boolean;
  store: Store;

  constructor(public navCtrl: NavController, public navParams: NavParams, public tableMovementsProvider: TableMovementsProvider,
    public events: Events, public nav: NavController, public modalCtrl: ModalController, public menu: MenuController,
    public userProvider:UserProvider, public logProvider: LogProvider, public generalProvider: GeneralProvider,
    public storeProvider: StoreProvider) {
    this.pinMenu = this.userProvider.getPinUnPin();
    this.events.subscribe("pinUnPin", value => {
      this.pinMenu = value;
    });
    this.store = this.storeProvider.getCurrent();
    this.init();
  }

  init() {
    this.fromHours = this.fillHours(0, 23);
    this.toHours = this.fillHours(0, 23);
    this.tablesCollectionFamily = [];
    this.hasResults = true;
    this.initDates();
  }
  fillHours(from, to) {
    let hours = [];
    for (let i = from; i <= to; i++)
      hours.push({ text: i + ':00', value: i });
    return hours;
  }
  hourChange(event) {
    this.fromHour = event.value;
    if (!this.toHour)
      this.toHour = this.fromHour + 1;
  }
  clean() {
    this.init();    
    this.dateFrom = undefined;
    this.dateTo = undefined;
    this.toHour = undefined;
    this.fromHour = undefined;
  }
  search() {
    this.waiting = true;
    try {
      if (this.until) {
        if (this.hour) {
          if (!this.dateFrom || !this.dateTo || this.fromHour == undefined || this.toHour == undefined)
            throw "Debe selecionar una fecha y hora";

          this.dateFrom.setHours(this.fromHour, 0, 0, 0);
          this.dateTo.setHours(this.toHour, 0, 0, 0);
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

          if (!this.dateFrom || this.fromHour == undefined || this.toHour == undefined)
            throw "Debe selecionar una fecha y hora";

          if (this.fromHour == this.toHour)
            throw "Las horas no pueden coincidir";

          this.dateFrom.setHours(this.fromHour, 0, 0, 0);
          this.dateTo.setHours(this.toHour, 0, 0, 0);

        } else {

          if (!this.dateFrom)
            throw "Debe selecionar una fecha";

          this.dateFrom.setHours(0, 0, 0, 0);
          this.dateTo.setHours(23, 59, 59, 999);
        }
      }
      this.tableMovementsProvider.getTableMovementsByDates().then(tables => {
        this.tablesCollectionFamily = tables.filter(table => {
          let openedAtCompare = moment(table.openedAt,'DD-MM-YYYY HH:mm').format('YYYY-MM-DD HH:mm');
          let dateFromCompare = moment(this.dateFrom).format('YYYY-MM-DD HH:mm');
          let dateToCompare = moment(this.dateTo).format('YYYY-MM-DD HH:mm');
          return openedAtCompare >= dateFromCompare && openedAtCompare <= dateToCompare;
        }).sort((a,b) => {
          if (a.createdAt > b.createdAt) { return -1 };
          if (a.createdAt < b.createdAt) { return 1 };
          return 0;
        });
        this.waiting = false;

        if (this.tablesCollectionFamily.length == 0)
          this.hasResults = false;
        else
          this.hasResults = true;
      });

    } catch (error) {
      this.generalProvider.getServerIncremental().then(time =>{
        let errors = {
          error: error,
          date: time,
          userId:this.store.id,
          page:"SearchPage",
          function:"search L130",
          module:"adminApp"
        }
        this.logProvider.addError(
          errors
        )
          this.generalProvider.logErrors(errors).then(res =>{
              return true;
          });
          this.generalProvider.sendErrorViaEmail(errors).then(res =>{
            return true;
          });
        });
      this.alert(error);
      this.waiting = false;
    }
  }
  viewOrder(order) {
    let modal = this.modalCtrl.create(ModalOrderPage, { order: order });
    modal.present();
  }
  async viewMovement(movement: TableOpeningFamily) {
    this.tableMovementsProvider.getTableMovementsFromFamily(movement);
    this.events.subscribe('GotAllTableMovementsFromFamily', (family) => {
      let modal = this.modalCtrl.create(ModalRestoActivityPage, { tableOpeningFamily: family });
      modal.onDidDismiss(data => {
        if (data != null)
          if (data.goToOrders == true)
            this.viewOrder(data.order);
      });
      modal.present();
      this.events.unsubscribe('GotAllTableMovementsFromFamily');
    });
  }
  alert(mensaje) {
    Swal({
      type: 'info',
      title: 'Mensaje',
      html: mensaje +
        '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsAccept" type="button" role="button"" class="customSwalBtnRed">' + 'Aceptar' + '</button>',
      showCancelButton: false,
      showConfirmButton: false,
    });
    let btn3 = document.getElementById("btnGiveOptionsAccept");
    btn3.addEventListener("click", (e: Event) => {
      Swal.close();
    });
  }
  initDates() {
    this.minDateFrom = new Date(2018, 1, 1);
    this.maxDateFrom = new Date();
    this.minDateTo = new Date(2018, 1, 1);
    this.maxDateTo = new Date();
  }
  changeUntil() {
    if(!this.until) { this.dateTo = undefined; }
  }
  dateFromChange(value) {
    if (value) {
      this.minDateTo = value;

      if (this.dateFrom > this.dateTo)
        this.dateTo = new Date(this.dateFrom);
    }
  }
  dateToChange(value: Date) {
    if (value) {
      this.maxDateFrom = value;

      if (this.dateFrom > this.dateTo)
        this.dateFrom = new Date(this.dateTo);
    }
  }
  hourFromChange(value) {
    if (this.until && this.dateFrom.getTime() != this.dateTo.getTime()) {
      this.toHours = this.fillHours(0, 23);
      this.fromHours = this.fillHours(0, 23);
    }
    else {
      this.toHours = this.fillHours(value + 1, 23);
    }
  }
  hourToChange(value) {
    if (this.until && this.dateFrom.getTime() != this.dateTo.getTime()) {
      this.fromHours = this.fillHours(0, 23);
      this.toHours = this.fillHours(0, 23);
    }
    else {
      this.fromHours = this.fillHours(0, value - 1);
    }
  }
  refreshHours() {
    this.hourFromChange(this.fromHour);
    this.hourToChange(this.toHour);
  }

  openMenu() {
    this.menu.open();
  }
}
