import { TableMovementsProvider } from '../../providers/tableMovements/tableMovements';
import { Component } from '@angular/core';
import { Events, ModalController } from 'ionic-angular';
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
import { ErrorLog } from '../../models/errorlog';
import { OrderProvider } from '../../providers/order/order';
import { Order } from '../../models/order';
import { orderStatus } from '../../app/enums';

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
    public tableMovementsProvider: TableMovementsProvider, public events: Events, public modalCtrl: ModalController,
    public userProvider: UserProvider, public logProvider: LogProvider, public generalProvider: GeneralProvider, 
    public storeProvider: StoreProvider, private orderProvider: OrderProvider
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

      this.tableMovementsProvider.getTableMovementsByDates(
        moment(this.dateFrom).unix(),
        moment(this.dateTo).unix()
      ).then(tables => {
        this.tablesCollectionFamily = tables;
        this.waiting = false;
        if (this.tablesCollectionFamily.length == 0) {
          this.hasResults = false;
        }
        else {
          this.hasResults = true;
        }
        this.getBookingTotalWithPreOrders();
      });
    } catch (e) {
      const error: ErrorLog = {
        error: JSON.stringify(e),
        userId: this.store.id,
        page: "SearchPage",
        function: "search L130",
        module: "adminApp"
      }
      this.logProvider.addError(error);
      this.logProvider.logErrors(error);
      this.logProvider.sendErrorViaEmail(error);
      this.alert(error.error);
      this.waiting = false;
    }
  }
  viewOrder(order) {
    let modal = this.modalCtrl.create(ModalOrderPage, { order: order });
    modal.present();
  }
  async viewMovement(movement: TableOpeningFamily) {
    this.getBookingPreOrdersAndPush(movement);
  }

  getBookingTotalWithPreOrders(){
    this.tablesCollectionFamily.forEach((movement)=>{
      let hasPre = false;
      if(movement.bookingId){
        this.orderProvider.getOrderByBookingId(movement.bookingId).then((orders: Order[])=>{
          if(orders){
            orders.forEach(ord=>{
              if(ord.orderDiscounts){
                hasPre = true;
              }
                if(ord.status != orderStatus.Cancelado){
                  if(movement.totalToPayWithSurcharge!=null && movement.totalToPayWithSurcharge!=undefined){
                    movement.tableOpenings[0].totalToPayWithSurcharge += ord.total;
                    movement.totalToPayWithSurcharge += ord.total;
                    if(movement.tableOpenings[0].surcharge && hasPre){
                      movement.tableOpenings[0].totalToPayWithSurcharge += movement.tableOpenings[0].surcharge;
                      movement.totalToPayWithSurcharge += movement.tableOpenings[0].surcharge;
                    }
                    if(ord.orderDiscounts){
                      ord.orderDiscounts.forEach((ordD)=>{
                        if(!ordD.Name.includes("IVA")){
                          movement.tableOpenings[0].totalToPayWithSurcharge -= ordD.Amount
                          movement.totalToPayWithSurcharge -= ordD.Amount;
                        }
                      });
                    }
                  }
                  else{
                    movement.tableOpenings[0].totalToPay += ord.total;
                    movement.totalToPay += ord.total
                    if(movement.tableOpenings[0].surcharge && hasPre){
                      movement.tableOpenings[0].totalToPay += movement.tableOpenings[0].surcharge;
                      movement.totalToPay += movement.tableOpenings[0].surcharge;
                    }
                    if(ord.orderDiscounts){
                      ord.orderDiscounts.forEach((ordD)=>{
                        movement.tableOpenings[0].totalToPay -= ordD.Amount
                        movement.totalToPay -= ordD.Amount;
                      });
                    }
                  }
                  if(movement.totalPaidByClient!=null && movement.totalPaidByClient!=undefined){
                    movement.tableOpenings[0].totalPaidByClient += ord.total;
                    movement.totalPaidByClient += ord.total;
                    if(movement.tableOpenings[0].surcharge && hasPre){
                      movement.tableOpenings[0].totalPaidByClient += movement.tableOpenings[0].surcharge;
                      movement.totalPaidByClient += movement.tableOpenings[0].surcharge;
                    }
                    if(ord.orderDiscounts){
                      ord.orderDiscounts.forEach((ordD)=>{
                        movement.tableOpenings[0].totalPaidByClient -= ordD.Amount
                        movement.totalPaidByClient -= ordD.Amount;
                      });
                    }
                  }
                  else{
                    movement.tableOpenings[0].totalToPayWithPropina += ord.total;
                    movement.totalToPayWithPropina += ord.total;
                    if(movement.tableOpenings[0].surcharge && hasPre){
                      movement.tableOpenings[0].totalToPayWithPropina += movement.tableOpenings[0].surcharge;
                      movement.totalToPayWithPropina += movement.tableOpenings[0].surcharge;
                    }
                    if(ord.orderDiscounts){
                      ord.orderDiscounts.forEach((ordD)=>{
                        movement.tableOpenings[0].totalToPayWithPropina -= ordD.Amount
                        movement.totalToPayWithPropina -= ordD.Amount;
                      });
                    }
                  }
                }
            });
          }
        })
      }
      if(hasPre){
        movement.tableOpenings[0].orders.forEach(ord=>{
          if(ord.status != orderStatus.Cancelado){
            if(!ord.isBooking){
            if(movement.totalToPayWithSurcharge!=null && movement.totalToPayWithSurcharge!=undefined){
                movement.tableOpenings[0].discounts.forEach((ordD)=>{
                  if(!ordD.Name.includes("IVA")){
                    movement.tableOpenings[0].totalToPayWithSurcharge -= ordD.Amount
                    movement.totalToPayWithSurcharge -= ordD.Amount;
                  }
                });
            }
            else{
                movement.tableOpenings[0].discounts.forEach((ordD)=>{
                  movement.tableOpenings[0].totalToPay -= ordD.Amount
                  movement.totalToPay -= ordD.Amount;
                });
            }
            if(movement.totalPaidByClient!=null && movement.totalPaidByClient!=undefined){
                movement.tableOpenings[0].discounts.forEach((ordD)=>{
                  if(!ordD.Name.includes("IVA")){
                    movement.tableOpenings[0].totalPaidByClient -= ordD.Amount
                    movement.totalPaidByClient -= ordD.Amount;
                    }
                });
            }
            else{
                movement.tableOpenings[0].discounts.forEach((ordD)=>{
                  movement.tableOpenings[0].totalToPayWithPropina -= ordD.Amount
                  movement.totalToPayWithPropina -= ordD.Amount;
                });
            }
          }
          }
      });
      }
    });
  }

  getBookingPreOrdersAndPush(movement){
    let pushedOrd: boolean = false;
    if (movement.bookingId) {
      this.orderProvider.getOrderByBookingId(movement.bookingId).then((orders: Order[]) => {
        if (orders) {
          pushedOrd = true;
          orders.forEach(ord => {
            ord.isBooking = true;
            if (!movement.tableOpenings[0].orders.find(order => order.orderNumber == ord.orderNumber)) {
              movement.tableOpenings[0].orders.push(ord);
            }
          })
        }
        let modal = this.modalCtrl.create(ModalRestoActivityPage, { tableOpeningFamily: movement, pushedOrder: pushedOrd });
        modal.onDidDismiss(data => {
        });
        modal.present();
      });
    }
    else {
      let modal = this.modalCtrl.create(ModalRestoActivityPage, { tableOpeningFamily: movement, pushedOrder: pushedOrd });
      modal.onDidDismiss(data => {
      });
      modal.present();
    }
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

  getTotalTip(movement) {
    let totalTip = 0;
    movement.tableOpenings.forEach(taOp => {
      totalTip += taOp.propina
    });
    if (!isNaN(totalTip)) {
      return totalTip;
    }
    return 0;
  }

  getSubTotal(movement) {
    let subTotal = 0;
    movement.tableOpenings.forEach(taOp => {
      if (!taOp.paidByOther) subTotal += taOp.totalToPay
    });
    return subTotal;
  }

  getTotal(movement) {
    let total = 0;
    movement.tableOpenings.forEach(taOp => {
      if (!taOp.paidByOther) total += taOp.totalToPayWithPropina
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
    if (!this.until) { this.dateTo = undefined; }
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
}
