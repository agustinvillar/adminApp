import { PaymentProvider } from './../../providers/payment/payment';
import { TableMovementsProvider } from '../../providers/tableMovements/tableMovements';
import { Component } from '@angular/core';
import { Events, ModalController, MenuController } from 'ionic-angular';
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
import { Payment } from '../../models/payment';
import { CommonCodeProvider } from '../../providers/common-code/common-code';
import { ModalmessagesPage } from '../modalmessages/modalmessages';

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
  messageBadge: number = 0;
  minDateTo: Date;
  maxDateTo: Date;
  fromHours: any;
  allBadges: any;
  toHours: any;
  pinMenu: boolean;
  store: Store;
  payments: Payment[];

  constructor(
    public tableMovementsProvider: TableMovementsProvider, public events: Events, public modalCtrl: ModalController, public menu: MenuController,
    public userProvider: UserProvider, public logProvider: LogProvider, public generalProvider: GeneralProvider,
    public storeProvider: StoreProvider, private commonCodeProvider: CommonCodeProvider, private paymentProvider: PaymentProvider
  ) {
    this.paymentProvider.getAll().then(payments => {
      this.payments = payments;
    });
    this.events.subscribe('badges', (allbadges) => {
      this.allBadges = allbadges;
    });
    this.allBadges = this.commonCodeProvider.getAllBadges();
    this.pinMenu = this.userProvider.getPinUnPin();
    this.events.subscribe("pinUnPin", value => {
      this.pinMenu = value;
    });
    this.store = this.storeProvider.getCurrent();
    this.getNewMessages();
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
          this.tablesCollectionFamily.forEach(t => {
            const payments = this.payments.filter(p => p.paymentId == Number(t.tableOpenings[0].paymentId));
            if (payments.length == 1) {
              const payment = payments[0];
              t.totalToPay = payment.totalToPay;
              t.totalToPayWithPropina = payment.totalToPay;
              if (payment.discounts && payment.discounts.length > 0) {
                let discountAmount = 0;
                for (const discount of payment.discounts) {
                  discountAmount += discount.amount;
                }
                t.tableOpenings[0].discountAmmount = discountAmount;
              }
              if (payment.surcharge && payment.surcharge > 0) {
                t.tableOpenings.forEach(to => {
                  if (payment.paymentId == Number(to.paymentId) && !to.paidByOther) to.surcharge = payment.surcharge
                })
              }
            }
          });
        }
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
    debugger;
    let modal = this.modalCtrl.create(ModalRestoActivityPage, { tableOpeningFamily: movement });
    modal.onDidDismiss(data => {
    });
    modal.present();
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

  openMenu() {
    this.menu.open();
  }

  getNewMessages() {
    this.commonCodeProvider.getNewMessages(this.store.id).subscribe(m => {
      this.messageBadge = m.length;
    })
  }

  showMessages() {
    this.commonCodeProvider.getUnreadMessagesForStore(this.store.id).then(m => {
      let messages: any = m
      messages.forEach(mess => {
        this.commonCodeProvider.updateMessageRead(mess);
      });
    });
    this.messageBadge = 0;
    let modalMessages = this.modalCtrl.create(ModalmessagesPage, { storeId: this.store.id })
    modalMessages.present();
  }
}
