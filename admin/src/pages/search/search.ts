import { Component } from '@angular/core';
import { Events, IonicPage, ModalController } from 'ionic-angular';
import moment from 'moment';
import Swal from 'sweetalert2';
import { orderStatus } from '../../app/enums';
import { ErrorLog } from '../../models/errorlog';
import { Store } from '../../models/store';
import { TableOpeningFamily } from '../../models/tableOpeningFamily';
import { GeneralProvider } from '../../providers/API/general/general';
import { BookingProvider } from '../../providers/booking/booking';
import { CommonCodeProvider } from '../../providers/common-code/common-code';
import { LoadingProvider } from '../../providers/loading/loading';
import { LogProvider } from '../../providers/log/log';
import { LOADER } from '../../providers/message';
import { OrderProvider } from '../../providers/order/order';
import { ADMIN_PAGES } from '../../providers/pages';
import { SettingProvider } from '../../providers/setting/setting';
import { StoreProvider } from '../../providers/store/store';
import { TableMovementsProvider } from '../../providers/tableMovements/tableMovements';
import { UserProvider } from '../../providers/user/user';

@IonicPage()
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
  store: Store;
  notShowNoConsumption: boolean = true;
  constructor(
      public tableMovementsProvider: TableMovementsProvider,
      public events: Events,
      public modalCtrl: ModalController,
      public userProvider: UserProvider,
      public logProvider: LogProvider,
      public generalProvider: GeneralProvider,
      public storeProvider: StoreProvider,
      private orderProvider: OrderProvider,
      private bookingProvider: BookingProvider,
      public settingsProvider: SettingProvider,
      public loadingProvider: LoadingProvider,
      public commonCodeProvider: CommonCodeProvider
  ) {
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
      for (let i = from; i <= to; i++) hours.push({
          text: i + ':00',
          value: i
      });
      return hours;
  }
  hourChange(event) {
      this.fromHour = event.value;
      if (!this.toHour) this.toHour = this.fromHour + 1;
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
                  if (
                      !this.dateFrom ||
                      !this.dateTo ||
                      this.fromHour == undefined ||
                      this.toHour == undefined
                  )
                      throw 'Debe selecionar una fecha y hora';
                  this.dateFrom.setHours(this.fromHour, 0, 0, 0);
                  this.dateTo.setHours(this.toHour, 0, 0, 0);
              } else {
                  if (!this.dateFrom || !this.dateTo) throw 'Debe selecionar una fecha';
                  this.dateFrom.setHours(0, 0, 0, 0);
                  this.dateTo.setHours(23, 59, 59, 999);
              }
          } else {
              this.dateTo = new Date(this.dateFrom);
              if (this.hour) {
                  if (
                      !this.dateFrom ||
                      this.fromHour == undefined ||
                      this.toHour == undefined
                  )
                      throw 'Debe selecionar una fecha y hora';
                  if (this.fromHour == this.toHour)
                      throw 'Las horas no pueden coincidir';
                  this.dateFrom.setHours(this.fromHour, 0, 0, 0);
                  this.dateTo.setHours(this.toHour, 0, 0, 0);
              } else {
                  if (!this.dateFrom) throw 'Debe selecionar una fecha';
                  this.dateFrom.setHours(0, 0, 0, 0);
                  this.dateTo.setHours(23, 59, 59, 999);
              }
          }
          this.tableMovementsProvider
              .getTableMovementsByDates(
                  moment(this.dateFrom).unix(),
                  moment(this.dateTo).unix()
              )
              .then((tables) => {
                  this.tablesCollectionFamily =
                      this.commonCodeProvider.cloneArray(tables);
                  this.tablesCollectionFamily = this.tablesCollectionFamily.filter(t => {
                      return !t.pending;
                  })
                  this.waiting = false;

                  this.filterItems();
                  if (this.tablesCollectionFamily.length == 0) {
                      this.hasResults = false;
                  } else {
                      this.hasResults = true;
                  }
                  this.loadingProvider.present(LOADER);
                  this.getBookingTotalWithPreOrders();
              });
      } catch (e) {
          const error: ErrorLog = {
              error: JSON.stringify(e),
              userId: this.store.id,
              page: 'SearchPage',
              function: 'search L130',
              module: 'adminApp',
          };
          this.logProvider.addError(error);
          this.logProvider.logErrors(error);
          this.logProvider.sendErrorViaEmail(error);
          this.alert(error.error);
          this.waiting = false;
      }
  }
  viewOrder(order) {
      let modal = this.modalCtrl.create(ADMIN_PAGES.MODAL_ORDER_PAGE, {
          order: order,
      });
      modal.present();
  }
  async viewMovement(movement: TableOpeningFamily) {
      console.log(movement);
      let modal = this.modalCtrl.create(ADMIN_PAGES.MODAL_RESTO_ACTIVITY_PAGE, {
          tableOpeningFamily: movement,
      });
      modal.onDidDismiss((data) => {});
      modal.present();
  }
  async getBookingTotalWithPreOrders() {
      let tableOp;
      let surcharge = this.settingsProvider.getSurcharge();
      for (let movement of this.tablesCollectionFamily) {
          if (movement.bookingId) {
              let book = this.bookingProvider.getBookingByIdMemory(
                  movement.bookingId
              );
              let orders: any = await this.orderProvider.getOrderByBookingId(
                  movement.bookingId
              );
              if (orders) {
                  orders.forEach((ord) => {
                      if (ord.status != orderStatus.Cancelado) {
                          if (book) {
                              tableOp = movement.tableOpenings.find((to) => {
                                  return to.userId == book.userId;
                              });
                              if (tableOp) {
                                  if (tableOp.paidByOther) {
                                      ord.isBooking = true;
                                      tableOp.orders.push(ord);
                                      tableOp = movement.tableOpenings.find((to) => {
                                          return to.payingForAll;
                                      });
                                  } else {
                                      ord.isBooking = true;
                                      tableOp.orders.push(ord);
                                  }
                                  this.setPreOrdersToTableOp(tableOp, ord);
                              }
                          }
                          movement.totalToPayWithSurcharge != null &&
                              movement.totalToPayWithSurcharge != undefined ?
                              (movement.totalToPayWithSurcharge += ord.total) :
                              (movement.totalToPayWithPropina += ord.total);
                          movement.totalPaidByClient != null &&
                              movement.totalPaidByClient != undefined ?
                              (movement.totalPaidByClient += ord.total) :
                              (movement.totalToPay += ord.total);
                          if (ord.orderDiscounts) {
                              ord.orderDiscounts.forEach((ordD) => {
                                  if (tableOp) {
                                      tableOp.totalPaidByClient != null &&
                                          tableOp.totalPaidByClient != undefined ?
                                          (tableOp.totalPaidByClient -= ordD.Amount) :
                                          (tableOp.totalToPay -= ordD.Amount);
                                      if (ordD.Type == 1) {
                                          tableOp.totalToPayWithSurcharge != null &&
                                              tableOp.totalToPayWithSurcharge != undefined ?
                                              (tableOp.totalToPayWithSurcharge -= ordD.Amount) :
                                              (tableOp.totalToPayWithPropina -= ordD.Amount);
                                      }
                                  }
                                  movement.totalPaidByClient != null &&
                                      movement.totalPaidByClient != undefined ?
                                      (movement.totalPaidByClient -= ordD.Amount) :
                                      (movement.totalToPay -= ordD.Amount);
                                  if (ordD.Type == 1) {
                                      movement.totalToPayWithSurcharge != null &&
                                          movement.totalToPayWithSurcharge != undefined ?
                                          (movement.totalToPayWithSurcharge -= ordD.Amount) :
                                          (movement.totalToPayWithPropina -= ordD.Amount);
                                  }
                              });
                          }
                      }
                  });
                  if (tableOp) {
                      tableOp.bookingPreOrderSurcharge = surcharge;
                      tableOp.totalToPayWithSurcharge != null &&
                          tableOp.totalToPayWithSurcharge != undefined ?
                          (tableOp.totalToPayWithSurcharge += surcharge) :
                          (tableOp.totalToPayWithPropina += surcharge);
                      tableOp.totalPaidByClient != null &&
                          tableOp.totalPaidByClient != undefined ?
                          (tableOp.totalPaidByClient += surcharge) :
                          (tableOp.totalToPay += surcharge);
                      movement.totalToPayWithSurcharge != null &&
                          movement.totalToPayWithSurcharge != undefined ?
                          (movement.totalToPayWithSurcharge += surcharge) :
                          (movement.totalToPayWithPropina += surcharge);
                      movement.totalPaidByClient != null &&
                          movement.totalPaidByClient != undefined ?
                          (movement.totalPaidByClient += surcharge) :
                          (movement.totalToPay += surcharge);
                  }
              }
          }
      }
      this.loadingProvider.dismiss();
  }
  setPreOrdersToTableOp(tableOp, ord) {
      tableOp.totalToPayWithSurcharge != null &&
          tableOp.totalToPayWithSurcharge != undefined ?
          (tableOp.totalToPayWithSurcharge += ord.total) :
          (tableOp.totalToPayWithPropina += ord.total);
      tableOp.totalPaidByClient != null && tableOp.totalPaidByClient != undefined ?
          (tableOp.totalPaidByClient += ord.total) :
          (tableOp.totalToPay += ord.total);
  }
  alert(mensaje) {
      Swal({
          type: 'info',
          title: 'Mensaje',
          html: mensaje +
              '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsAccept" type="button" role="button"" class="customSwalBtnRed">' +
              'Aceptar' +
              '</button>',
          showCancelButton: false,
          showConfirmButton: false,
      });
      let btn3 = document.getElementById('btnGiveOptionsAccept');
      btn3.addEventListener('click', (e: Event) => {
          Swal.close();
      });
  }
  getTotalTip(movement) {
      let totalTip = 0;
      movement.tableOpenings.forEach((taOp) => {
          totalTip += taOp.propina;
      });
      if (!isNaN(totalTip)) {
          return totalTip;
      }
      return 0;
  }
  getSubTotal(movement) {
      let subTotal = 0;
      movement.tableOpenings.forEach((taOp) => {
          if (!taOp.paidByOther) subTotal += taOp.totalToPay;
      });
      return subTotal;
  }
  getTotal(movement) {
      let total = 0;
      movement.tableOpenings.forEach((taOp) => {
          if (!taOp.paidByOther) total += taOp.totalToPayWithPropina;
      });
      return total;
  }
  initDates() {
      this.dateFrom = new Date();
      this.dateTo = new Date();
      this.minDateFrom = new Date(2018, 1, 1);
      this.maxDateFrom = new Date();
      this.minDateTo = new Date(2018, 1, 1);
      this.maxDateTo = new Date();
  }
  changeUntil() {
      if (!this.until) {
          this.dateTo = undefined;
      }
  }
  dateFromChange(value) {
      if (value) {
          this.minDateTo = value;
          if (this.dateFrom>this.dateTo) this.dateTo = new Date(this.dateFrom);
      }
  }
  dateToChange(value: Date) {
      if (value) {
          this.maxDateFrom = value;
          if (this.dateFrom>this.dateTo) this.dateFrom = new Date(this.dateTo);
      }
  }
  hourFromChange(value) {
      if (this.until && this.dateFrom.getTime() != this.dateTo.getTime()) {
          this.toHours = this.fillHours(0, 23);
          this.fromHours = this.fillHours(0, 23);
      } else {
          this.toHours = this.fillHours(value + 1, 23);
      }
  }
  hourToChange(value) {
      if (this.until && this.dateFrom.getTime() != this.dateTo.getTime()) {
          this.fromHours = this.fillHours(0, 23);
          this.toHours = this.fillHours(0, 23);
      } else {
          this.fromHours = this.fillHours(0, value - 1);
      }
  }
  refreshHours() {
      this.hourFromChange(this.fromHour);
      this.hourToChange(this.toHour);
  }
  filterItems() {
      this.tablesCollectionFamily = this.tablesCollectionFamily.filter(item => {
          if (item.closed && ((this.notShowNoConsumption && ((item.totalToPayWithPropina && item.totalToPayWithPropina>0) || (item.totalPaidByClient && item.totalPaidByClient>0))) || !this.notShowNoConsumption)) {
              return item;
          } else {
              return false
          }
      })
  }
}