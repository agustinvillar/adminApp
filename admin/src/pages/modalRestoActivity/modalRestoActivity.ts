import { PaymentOrderType } from './../../app/enums';
import { Component } from '@angular/core';
import { ViewController, NavParams, AlertController, Events } from 'ionic-angular';
import * as moment from 'moment';
import { TableOpeningFamily } from '../../models/tableOpeningFamily';
import { Table } from '../../models/table';
import { StoreProvider } from '../../providers/store/store';
import { Store } from '../../models/store';
import { User } from '../../models/user';
import { UserProvider } from '../../providers/user/user';
import Swal from 'sweetalert2'
import { MoroseDebt } from '../../models/moroseDebt';
import { SettingProvider } from '../../providers/setting/setting';
import * as Enums from '../../app/enums';
import { TableOpening } from '../../models/tableOpening';
import { PaymentProvider } from '../../providers/payment/payment';
import { ModalPage } from '../abstracts/modal';
import { TableMovementsProvider } from '../../providers/tableMovements/tableMovements';
import { CommonCodeProvider } from '../../providers/common-code/common-code';
import { AngularFirestore } from 'angularfire2/firestore';
import { OrderProvider } from '../../providers/order/order';
import { LoadingProvider } from '../../providers/loading/loading';
import { GeneralProvider } from '../../providers/API/general/general';
import { BookingProvider } from '../../providers/booking/booking';
import { Bookings } from '../../models/bookings';

@Component({
  selector: 'page-modalRestoActivity',
  templateUrl: 'modalRestoActivity.html',
})
export class ModalRestoActivityPage extends ModalPage {
  table: Table;
  tableOpeningFamily: TableOpeningFamily;
  timeInTable = "01:25";
  tablesCollectionFamily: Array<TableOpeningFamily>;
  selectedTable: number;
  tables: Array<Table>;
  store: Store;
  user: User;
  fromPending: boolean;
  debts: Array<MoroseDebt>
  pending: any;
  totalToPay: number;
  totalToPayWithPropina: number;
  totalToPayWithSurcharge: number;
  totalToPayTF: number;
  totalPaidByClient: number;
  surcharge: number;
  booking: Bookings;
  pushedOrder: boolean;

  constructor(public viewCtrl: ViewController, public navParams: NavParams,
    public alertCtrl: AlertController, public storeProvider: StoreProvider, public userProvider: UserProvider,
    public settingsProvider: SettingProvider, public events: Events,
    public tableMovementsProvider: TableMovementsProvider,
    public paymentProvider: PaymentProvider, public commonCodeProvider: CommonCodeProvider, public afs: AngularFirestore,
    public orderProvider: OrderProvider, public loadingProvider: LoadingProvider, public generalProvider: GeneralProvider,
    public bookingProvider: BookingProvider) {
    super(viewCtrl, events)
    this.loadingProvider.present("cargando...");
    this.surcharge = this.settingsProvider.getSurcharge();
    this.tableOpeningFamily = navParams.get('tableOpeningFamily');
    this.pushedOrder = navParams.get('pushedOrder');
    this.table = navParams.get('table');
    this.fromPending = navParams.get('fromPending');
    this.pending = navParams.get('pending');
    if (this.fromPending) {
      this.tableOpeningFamily = this.pending.family;
      this.totalToPay = this.tableOpeningFamily.totalToPay;
    } else {
      if (!this.tableOpeningFamily.closed) {
        this.tableMovementsProvider.evaluateCulteryInFamily(this.tableOpeningFamily, null);
        this.tableMovementsProvider.calculateTotalToPayFamily(this.tableOpeningFamily);
        this.totalToPay = this.tableOpeningFamily.totalToPayWithPropina;
      }
      this.totalToPay = this.tableOpeningFamily.totalToPayWithPropina;
    }
    if (this.tableOpeningFamily.bookingId) {
      this.booking = this.bookingProvider.getBookingByIdMemory(this.tableOpeningFamily.bookingId);
    }
    this.selectedTable = this.tableOpeningFamily.tableNumberId;
    this.store = this.storeProvider.getCurrent();
    this.userProvider.getCurrent().take(1).subscribe(usu => {
      this.user = usu;
    });
    this.orderProvider.getOrdersByFamily(this.tableOpeningFamily).then(res => {
      if(!this.pushedOrder){
        let orders: any = res;
        this.sortOrdersIntoFamily(orders);
        this.sortOrders();
      }
      this.loadingProvider.dismiss();
    });
    // Sets the Time in Table with how many hours passed since it opened
    var rightNow = this.generalProvider.getCalculatedTime();
    var endTime = rightNow;
    if (this.tableOpeningFamily.closed) {
      endTime = moment(this.tableOpeningFamily.closedAt, "DD-MM-YYYY HH:mm:ss");
    }
    var startedAt = moment(this.tableOpeningFamily.openedAt, "YYYY-MM-DD HH:mm:ss");
    var differenceInHours = Math.floor((endTime.diff(startedAt, 'minutes', true) / 60));
    var differenceInMinutes = (endTime.diff(startedAt, 'minutes', true) % 60).toFixed();
    if (Number(differenceInMinutes) < 10) {
      differenceInMinutes = "0" + differenceInMinutes;
    }

    this.timeInTable = differenceInHours + ":" + differenceInMinutes;
    if(this.tableOpeningFamily && this.tableOpeningFamily.closed){
      this.setPreOrderPrice();
      this.calculateTotalWithPreOrderDiscounts();
      this.calculateTotalWithPreOrderDiscountsCard();
    }
  }

  sortOrders() {
    if (this.tableOpeningFamily && this.tableOpeningFamily.tableOpenings && this.tableOpeningFamily.tableOpenings.length > 0) {
      this.tableOpeningFamily.tableOpenings.forEach(tableOpening => {
        tableOpening.orders = tableOpening.orders.sort(function(a, b) {
          if (a.madeAt && b.madeAt) {
            if (a.madeAt < b.madeAt) { return -1 };
            if (a.madeAt > b.madeAt) { return 1 };
            return 0;
          } else {
            if (a.orderDate < b.orderDate) { return -1 };
            if (a.orderDate > b.orderDate) { return 1 };
            return 0;
          }
        });
      });
    }
  }

  // dismiss modal
  dismiss() {
    this.viewCtrl.dismiss();
  }

  sortOrdersIntoFamily(orders) {
    let newToOrder = [];
    let payingForAll;
    let paidBy = [];
    let others = [];
    for (let to of this.tableOpeningFamily.tableOpenings) {
      if (to.payingForAll) {
        payingForAll = to;
      } else if (to.paidByOther) {
        paidBy.push(to);
      } else {
        others.push(to);
      }
      to.orders = orders.filter(o => {
        return o.tableOpeningId == to.id;
      });
    }
    if (payingForAll) {
      this.commonCodeProvider.concatArray(newToOrder, paidBy);
      newToOrder.push(payingForAll);
      this.commonCodeProvider.concatArray(newToOrder, others);
    } else {
      this.commonCodeProvider.concatArray(newToOrder, others);
    }
    this.tableOpeningFamily.tableOpenings = newToOrder;
  }

  confirmDebt() {
    Swal({
      type: 'info',
      title: '¿Desea confirmar la mesa como morosa?',
      html: 'Al confirmar morosidad se le generará una deuda al cliente.' +
        '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsCancel" type="button" role="button"" class="customSwalBtnRed">' + 'Cancelar' + '</button>' +
        '<button id="btnGiveOptionsOk" type="button" role="button" class="customSwalBtnGreen" >' + 'Confirmar' + '</button><br></div>',
      showCancelButton: false,
      showConfirmButton: false,
    });
    let btn = document.getElementById("btnGiveOptionsOk");
    btn.addEventListener("click", (e: Event) => {
      Swal.close();
      this.debts = new Array<MoroseDebt>();
      let evaluate: boolean = false;
      let cash = [];
      if (this.tableOpeningFamily.tableOpenings.length > 0) {
        this.tableMovementsProvider.evaluateCulteryInFamily(this.tableOpeningFamily,null);
        for (let mov of this.tableOpeningFamily.tableOpenings) {
          evaluate = evaluate || mov.morose;
          if (mov.morose) {
            let morose = {
              tableFam: this.tableOpeningFamily.id,
              tableOp: mov,
              overCharge: this.settingsProvider.getConstantMorosePenalty(),
              totalToPay: this.calculateTotalToPay(mov),
            };
            this.debts.push(morose);
          } else if (!mov.paymentId && ((!mov.paymentId) || (mov.confirmationCash && !mov.cashPaymentConfirmed))) {
            cash.push(mov);
          }
        }
      }
      if (evaluate) {
        this.tableOpeningFamily.pending = false;
        if (cash.length > 0) {
          this.payWithCashArray(cash).then(() => {
            this.tableMovementsProvider.resolvePending(this.pending.id).then(res => {
              for (let mor of this.debts) {
                this.userProvider.setAsMorosoeAndSetDebt(mor, this.store.name);
              }
            })
          });
        } else {
          this.tableMovementsProvider.resolvePending(this.pending.id).then(res => {
            for (let mor of this.debts) {
              this.userProvider.setAsMorosoeAndSetDebt(mor, this.store.name);
            }
          });
        }
        this.dismiss();
      } else {
        Swal({
          title: "Error",
          html: 'Debe marcar al menos un usuario de la mesa como moroso',
          type: 'error',
          showConfirmButton: true,
        });
      }
    });
    let btn2 = document.getElementById("btnGiveOptionsCancel");
    btn2.addEventListener("click", (e: Event) => {
      Swal.close();
    });
  }


  calculateTotalToPay(mov: TableOpening) {
    let ret = 0;
    for (let order of mov.orders) {
      if (order.status == Enums.orderStatus.Preparando || order.status == Enums.orderStatus.Servido || (order.status == Enums.orderStatus.Cancelado && order.cancelSource == Enums.cancelSource.system)) {
        for (let it of order.items) {
          ret += it.price;
        }
      }
    }
    return ret;
  }

  hasBookingOrders(tableOpening){
    let hasBook = false;
      tableOpening.orders.forEach(ord=>{
        if(ord.isBooking){
          hasBook = true;
        }
      });
    return hasBook;
  }

  hasActualOrders(tableOpening){
    let hasActual = false;
    tableOpening.orders.forEach(ord=>{
      if(!ord.isBooking){
        hasActual = true;
      }
    });
    return hasActual;
  }

  confirmOk() {
    Swal({
      type: 'info',
      title: '¿Desea confirmar regularidad?',
      html: 'Si confirma regularidad no se generará deuda y la mesa será marcada como regular.' +
        '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsCancel" type="button" role="button"" class="customSwalBtnRed">' + 'Cancelar' + '</button>' +
        '<button id="btnGiveOptionsOk" type="button" role="button" class="customSwalBtnGreen" >' + 'Confirmar' + '</button><br></div>',
      showCancelButton: false,
      showConfirmButton: false,
    });
    let btn = document.getElementById("btnGiveOptionsOk");
    btn.addEventListener("click", (e: Event) => {
      Swal.close();
      this.tableOpeningFamily.pending = false;
      let cash = [];

      for (let to of this.tableOpeningFamily.tableOpenings) {
        if (((!to.paymentId) || (to.confirmationCash && !to.cashPaymentConfirmed))) {
          cash.push(to);
        }
      }
      if (cash.length > 0) {
        this.payWithCashArray(cash).then(() => {
          this.tableMovementsProvider.resolvePending(this.pending.id);
          this.dismiss();
        })
      } else {
        this.tableMovementsProvider.resolvePending(this.pending.id);
        this.dismiss();
      }
    });
    let btn2 = document.getElementById("btnGiveOptionsCancel");
    btn2.addEventListener("click", (e: Event) => {
      Swal.close();
    });
  }

  payWithCash(to: TableOpening) {
    const total = to.totalToPayWithPropina;
    return this.paymentProvider.payWithCash(
      to, total, PaymentOrderType.TABLE_OPENING, this.tableOpeningFamily
    ).then(paymentId => {
      this.tableMovementsProvider.transactionCloseTableOpeningCash(this.tableOpeningFamily, to, paymentId, true, to.payWithPOS);
      this.tableMovementsProvider.updateFirebaseIdTableOpeningPayment(paymentId, this.tableOpeningFamily.id, to.id);
      this.userProvider.getCustomer(to.userId).take(1).subscribe(cus => {
        let customer: any = cus;
        this.paymentProvider.add({
          user: customer, 
          tableOpening: to, 
          tableOpeningFamily: this.tableOpeningFamily,
          paymentId: Number(paymentId)
        });
      });
    })
  }

  payWithCashArray(toOpenings) {
    if (toOpenings.length == 0) {
      return;
    } else {
      this.tableMovementsProvider.evaluateCulteryInFamily(this.tableOpeningFamily,null);
      let pay = this.tableMovementsProvider.calculateTotalToPay(toOpenings[0], this.tableOpeningFamily.hasActiveBookOrders);
      if (pay > 0) {
        return this.payWithCash(toOpenings[0]).then(() => {
          toOpenings = toOpenings.filter(a => {
            return a.id != toOpenings[0].id;
          });
          this.payWithCashArray(toOpenings);
        })
      } else {
        toOpenings = toOpenings.filter(a => {
          return a.id != toOpenings[0].id;
        });
        this.payWithCashArray(toOpenings);
      }
    }
  }

  goToOrders(tableOpn) {
    this.viewCtrl.dismiss({ createAddOrderModal: true, tableOpening: tableOpn, tableOpeningFamilyRef: this.tableOpeningFamily.id });
  }

  setPreOrderPrice(){
    let setPrice = true;
    this.totalPaidByClient = this.tableOpeningFamily.totalPaidByClient;
    this.totalToPayWithPropina = this.tableOpeningFamily.totalToPayWithPropina;
    this.totalToPayTF = this.tableOpeningFamily.totalToPay;
    this.totalToPayWithSurcharge = this.tableOpeningFamily.totalToPayWithSurcharge;
    for (let i = 0; i < this.tableOpeningFamily.tableOpenings.length; i++) {
     const taop = this.tableOpeningFamily.tableOpenings[i];
     for (let n = 0; n < taop.orders.length; n++) {
       const ord = taop.orders[n];
       if(!ord.isBooking){
        setPrice = false;
       }
     }
    }
    this.totalPaidByClient = this.tableOpeningFamily.totalPaidByClient;
    this.totalToPayWithPropina = this.tableOpeningFamily.totalToPayWithPropina;
    this.totalToPayTF = this.tableOpeningFamily.totalToPay;
    this.totalToPayWithSurcharge = this.tableOpeningFamily.totalToPayWithSurcharge;
    for (let i = 0; i < this.tableOpeningFamily.tableOpenings.length; i++) {
     const taop = this.tableOpeningFamily.tableOpenings[i];
     for (let n = 0; n < taop.orders.length; n++) {
       const ord = taop.orders[n];
       if(setPrice){
        this.totalToPayWithPropina += ord.total;
        this.totalToPayTF += ord.total;
        this.totalPaidByClient += ord.total;
        this.totalToPayWithSurcharge += ord.total;
       }
       else{
        this.totalToPayWithPropina += ord.total;
        this.totalToPayTF += ord.total;
       }
     }
    }
  }

  calculateTotalWithPreOrderDiscounts(){
    let hasPre: boolean
    for (let i = 0; i < this.tableOpeningFamily.tableOpenings.length; i++) {
       hasPre = false;
      const taop = this.tableOpeningFamily.tableOpenings[i];
      for (let n = 0; n < taop.orders.length; n++) {
        const ord = taop.orders[n];
        if(ord.orderDiscounts){
          if(ord.isBooking){
            hasPre = true;
            for (let x = 0; x < ord.orderDiscounts.length; x++) {
              const ordD = ord.orderDiscounts[x];
              this.totalPaidByClient -= ordD.Amount;
              this.totalToPayWithPropina -= ordD.Amount;
            }
          }
        }
      }
      if(taop.surcharge && hasPre){
        this.totalPaidByClient += taop.surcharge;
        this.totalToPayWithPropina += taop.surcharge;
      }
    }
  }

  calculateTotalWithPreOrderDiscountsCard(){
    let hasPre: boolean;
    for (let i = 0; i < this.tableOpeningFamily.tableOpenings.length; i++) {
      hasPre = false;
      const taop = this.tableOpeningFamily.tableOpenings[i];
      for (let n = 0; n < taop.orders.length; n++) {
        const ord = taop.orders[n];
        if(ord.orderDiscounts){
          if(ord.isBooking){
            hasPre = true;
            for (let x = 0; x < ord.orderDiscounts.length; x++) {
              const ordD = ord.orderDiscounts[x];
              if(!ordD.Name.includes("IVA")){
                this.totalToPayTF -= ordD.Amount;
                this.totalToPayWithSurcharge -= ordD.Amount;
              }
            }
          }
        }
      }
      if(taop.surcharge && hasPre){
        this.totalToPayTF += taop.surcharge;
        this.totalToPayWithSurcharge += taop.surcharge;
      }
    }
  }
}
