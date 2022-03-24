import { Component, HostListener, ViewChild } from '@angular/core';
import {
  AlertController,
  Events,
  IonicPage,
  ModalController,
  NavController,
  Select,
  Toast,
  ToastController
} from 'ionic-angular';
import * as moment from 'moment';
import { Subscription } from 'rxjs';
import Swal from 'sweetalert2';
import * as Enums from '../../app/enums';
import { GiftedProduct } from '../../models/giftedProduct';
import { Order } from '../../models/order';
import { Store } from '../../models/store';
import { Table } from '../../models/table';
import { TableOpening } from '../../models/tableOpening';
import { TableOpeningFamily } from '../../models/tableOpeningFamily';
import { User } from '../../models/user';
import { GeneralProvider } from '../../providers/API/general/general';
import { CommonCodeProvider } from '../../providers/common-code/common-code';
import { CAN_SWITCH_TABLE } from '../../providers/constants';
import {
  ERROR_TABLE_IS_ON_PAY_FLOW,
  WARNING_TABLE_ALREADY_HAS_WAITER
} from '../../providers/errors';
import { LogProvider } from '../../providers/log/log';
import { NotificationBadgesProvider } from '../../providers/notificationBadges/notificationBadges';
import { OrderProvider } from '../../providers/order/order';
import { ADMIN_PAGES } from '../../providers/pages';
import { PrintProvider } from '../../providers/print/print';
import { SRIntegrationProvider } from '../../providers/SRIntegration/SRIntegration';
import { StoreProvider } from '../../providers/store/store';
import { TableMovementsProvider } from '../../providers/tableMovements/tableMovements';
import { UserProvider } from '../../providers/user/user';
import { PaymentOrderType } from './../../app/enums';
import { BillingInfo } from './../../models/billingInfo';
import { LoadingProvider } from './../../providers/loading/loading';
import { PaymentProvider } from './../../providers/payment/payment';
import { PrintEventProvider } from '../../providers/printEvent/printEvent';

@IonicPage()
@Component({
  selector: 'page-restoActivity',
  templateUrl: 'restoActivity.html',
})
export class RestoActivityPage {
  @ViewChild('mySelect') selectRef: Select;
  orders: Array<Order>;
  tablesCollection: Array<TableOpening>;
  tablesCollectionFamily: Array<TableOpeningFamily>;
  storeTables: Array<Table>;
  selectedMovement: TableOpeningFamily;
  selectedTable: Table;
  store: Store;
  user: User;
  selectedWaiter: any;
  changeTableNum: number;
  freeTables: Array<Table>= null;
  changedTable: boolean = false;
  timeInTable: string;
  resValue: number;
  firstInit: boolean = false;
  selectedOrderArray: Array<Order>;
  searchingData: boolean;
  hasActivity: boolean = true;
  selected: boolean;
  toast: Toast;
  canSwitchTables: boolean = CAN_SWITCH_TABLE;
  surcharge: number;
  public reloadTimer: any = 0;
  timerInterval;
  listenToSubscription: boolean = true;
  userTypes = Enums.userType;
  billingInfo: BillingInfo;
  waiters: Array<User>;
  foodAverage: number = 0;
  serviceAverage: number = 0;
  priceAverage: number = 0;
  hygieneAverage: number = 0;
  showFeedback: boolean = false;
  hasGifts: boolean = false;
  giftUsed: GiftedProduct;
  subscriptions: Array<Subscription>;
  selectOptions = {
      title: 'Mozos',
  };
  cutleryAlertInProgress: boolean;
  @HostListener('document:click', ['$event'])
  andClickEvent(event) {
      if (event.srcElement.classList.contains('square-container')) {
          this.selectTable(null);
      }
  }
  constructor(
      public nav: NavController,
      public tableMovementsProvider: TableMovementsProvider,
      public modalCtrl: ModalController,
      public events: Events,
      public userProvider: UserProvider,
      public storeProvider: StoreProvider,
      public toastCtrl: ToastController,
      public commonCodeProvider: CommonCodeProvider,
      public loading: LoadingProvider,
      private generalProvider: GeneralProvider,
      public notificationBadgesProvider: NotificationBadgesProvider,
      private paymentProvider: PaymentProvider,
      public logProvider: LogProvider,
      public orderProvider: OrderProvider,
      public alertCtrl: AlertController,
      public srIntegrationProvider: SRIntegrationProvider,
      public printEventProvider: PrintEventProvider,
      private printProvider: PrintProvider
  ) {
      this.billingInfo = {
          CountBooking: 0,
          CountTableOpening: 0,
          CountTakeAway: 0,
          TotalCash: 0,
          TotalDay: 0,
          TotalOnline: 0,
          TotalPOS: 0,
          TotalTableOpenings: 0,
          TotalTakeAway: 0,
          TotalTips: 0,
      };
      this.toast = this.toastCtrl.create({
          message: '¡Cambios Guardados!',
          duration: 3000,
          position: 'middle',
      });
      this.selectedTable = null;
      this.subscriptions = [];
      const sub1 = this.userProvider.authenticated.subscribe((res) => {
          this.user = res;
      });
      this.subscriptions.push(sub1);
      this.tablesCollectionFamily =
          this.tableMovementsProvider.getFamilyInitiated();
      const sub2 = this.storeProvider.storeSubject.subscribe((store) => {
          if (store) {
              this.store = store;
              this.giftUsed = this.checkActiveGiftedProducts();
              this.hasGifts = this.giftUsed != null;
              this.getActivity();
              this.convertToStoreTables();
              this.firstInit = true;
              this.freeTables = this.storeProvider.getFreeTables();
              if (this.selectedTable) {
                  let filter = this.storeTables.filter((table) => {
                      return table.numberId == this.selectedTable.numberId;
                  });
                  if (filter && filter[0]) {
                      this.selectedTable = filter[0];
                      if (!this.selectedTable.hasMovement) {
                          this.searchingData = false;
                      }
                  }
              }
              this.userProvider.getWaitersOnce(this.store.id).then((res) => {
                  let aux: any = res;
                  this.waiters = aux;
              });
          }
      });
      this.subscriptions.push(sub2);
      const sub3 = this.orderProvider.tableOrdersSubject.subscribe((orders) => {
          this.orders = orders;
          this.getFamilyOrders();
      });
      this.subscriptions.push(sub3);
      const sub4 = this.tableMovementsProvider.tableSubject.subscribe(
          (tableOpeningFamilyArray) => {
              this.tablesCollectionFamily = tableOpeningFamilyArray;
              if (this.selectedTable && this.listenToSubscription) {
                  this.checkIfMovement();
              }
              this.giftUsed = this.checkActiveGiftedProducts();
              if (this.giftUsed) {
                  this.askForGifts(this.tablesCollectionFamily);
              }
          }
      );
      this.subscriptions.push(sub4);
      this.initializeFeedback();
      this.loading.dismiss();
      // TODO report by most sale item
  }
  askForGifts(movements) {
      let canAsk = false;
      if (this.hasGifts) {
          for (let movement of movements) {
              if (
                  !movement.giftsQty &&
                  !movement.closed &&
                  !this.cutleryAlertInProgress
              ) {
                  canAsk = true;
                  for (let tableOp of movement.tableOpenings) {
                      canAsk =
                          canAsk && !tableOp.confirmationCash && !tableOp.isPayingFlow;
                  }
                  if (canAsk) return this.setCutlery(movement);
              }
          }
      }
  }
  ionViewDidEnter() {
      this.nav.viewDidEnter.subscribe((view) => {
          document.addEventListener('visibilitychange', (change) => {
              if (
                  view.instance &&
                  view.instance.constructor &&
                  view.instance.constructor.name != ADMIN_PAGES.CATEGORIES_PAGE &&
                  view.instance.constructor.name != ADMIN_PAGES.CATEGORY_DETAIL_PAGE &&
                  view.instance.constructor.name != ADMIN_PAGES.ITEM_DETAIL_PAGE &&
                  view.instance.constructor.name !=
                  ADMIN_PAGES.MODAL_MENU_MAPPING_PAGE &&
                  view.instance.constructor.name != ADMIN_PAGES.MENUS_PAGE &&
                  view.instance.constructor.name != ADMIN_PAGES.ORDER_PAGE &&
                  view.instance.constructor.name != ADMIN_PAGES.MODAL_ORDER_PAGE
              ) {
                  if (change) {
                      if (document.visibilityState === 'hidden') {
                          this.setTimer();
                      }
                      if (document.visibilityState === 'visible') {
                          if (this.reloadTimer>60 * 100) {
                              location.reload();
                          } else {
                              this.reloadTimerFunc();
                          }
                      }
                  }
              }
          });
      });
  }
  checkActiveGiftedProducts() {
      let now = this.generalProvider.getCalculatedTime().format('YYYY-MM-DD');
      if (
          this.store &&
          this.store.giftedProducts &&
          this.store.giftedProducts.length>0
      ) {
          for (let gift of this.store.giftedProducts) {
              if (gift.active && gift.validUntil >= now) return gift;
          }
      }
      return null;
  }
  setTimer() {
      this.timerInterval = setInterval((x) => {
          this.reloadTimer += 1;
      }, 1000);
  }
  sortTables() {
      this.storeTables.sort((n1, n2) => {
          return (
              (n1.numberToShow ? n1.numberToShow : n1.numberId) -
              (n2.numberToShow ? n2.numberToShow : n2.numberId)
          );
      });
  }
  ionViewDidLeave() {
      clearInterval(this.timerInterval);
  }
  reloadTimerFunc() {
      this.reloadTimer = 0;
  }
  getActivity() {
      this.paymentProvider
          .getBillingInfo(this.store)
          .then((info) => {
              this.billingInfo = info;
          })
          .catch((error) => {
              this.logProvider.logErrors({
                  error: JSON.stringify(error),
                  function: 'BillingInfo',
                  module: 'adminApp',
                  page: 'Resto Activity',
                  userId: this.user.id,
              });
          });
  }
  convertToStoreTables() {
      let newArray = [];
      if (this.store.tables) {
          for (let table of this.store.tables) {
              newArray.push(table);
          }
      }
      this.storeTables = newArray;
      this.sortTables();
  }
  hide() {
      let x = document.getElementById('hidethis');
      if (x.style.display === 'none') {
          x.style.display = 'block';
      } else {
          x.style.display = 'none';
      }
  }
  changeTable() {
      if (this.changeTableNum != this.selectedTable.numberId) {
          this.loading.present('Cambiando la mesa');
          Swal({
              type: 'info',
              title: 'Mover mesa',
              html: '¿Estás seguro de cambiar el número de mesa?' +
                  '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsAccept" type="button" role="button"" class="customSwalBtnRed">' +
                  'Aceptar' +
                  '</button>' +
                  '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsCancel" type="button" role="button"" class="customSwalBtnGreen">' +
                  'Cancelar' +
                  '</button>',
              showCancelButton: false,
              showConfirmButton: false,
          });
          let btn = document.getElementById('btnGiveOptionsAccept');
          btn.addEventListener('click', (e: Event) => {
              this.generalProvider.getServerIncremental().then((incremental) => {
                  let date = moment(
                      this.selectedMovement.openedAt,
                      'DD-MM-YYYY HH:mm:ss'
                  );
                  let tables = this.storeProvider.getTables();
                  this.tableMovementsProvider
                      .changeTableTransaction(
                          date,
                          this.store,
                          this.changeTableNum,
                          this.selectedTable.numberId,
                          this.selectedMovement.id,
                          incremental
                      )
                      .then(
                          (res) => {
                              //success
                              this.changeTableHappyOutcome(tables);
                              this.loading.dismiss();
                          },
                          (err) => {
                              Swal({
                                  type: 'error',
                                  title: 'Lo sentimos, no se pudo cambiar la mesa',
                                  showConfirmButton: true,
                              });
                              this.loading.dismiss();
                          }
                      );
                  Swal.close();
              });
          });
          let btn2 = document.getElementById('btnGiveOptionsCancel');
          btn2.addEventListener('click', (e: Event) => {
              Swal.close();
          });
      } else {
          Swal({
              type: 'error',
              title: 'La mesa de destino no puede ser la misma que la actual.',
              showConfirmButton: true,
          });
      }
  }
  errorReserved(loader) {
      Swal({
          type: 'error',
          title: 'Lo sentimos, el horario ya está reservado o es muy próximo a otra reserva',
          showConfirmButton: true,
      });
  }
  changeTableHappyOutcome(tables) {
      this.selectedMovement.tableNumberId = this.changeTableNum;
      this.freeTables = this.storeProvider.getFreeTables();
      this.selectedTable = tables[this.changeTableNum - 1];
      this.toast.present();
      this.changedTable = true;
  }
  sendWaiter() {
      this.selectedMovement.waiterNeeded = false;
      this.tableMovementsProvider.sendWaiter(this.selectedMovement);
      Swal({
          type: 'info',
          title: 'Mesa atendida',
          html: 'Mozo enviado a mesa' +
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
  setCutlery(movement) {
      if (
          (!this.store.cutlery || !this.store.culteryPrice) &&
          !this.store.artisticCutleryFlag &&
          !this.hasGifts
      )
          return;
      this.cutleryAlertInProgress = true;
      let html = '';
      if (this.store.cutlery)
          html =
          '<div style="margin-top:1%; font-size: 2rem!important;"><label>Cantidad de cubiertos: <label><input id="swal-cutlery-price" style="margin-left:2%;"></div>';
      if (this.store.artisticCutleryFlag)
          html +=
          '<div style="margin-top:1%; font-size: 2rem!important;"><br><label>Cubierto artístico: <label><input id="swal-artistic-cutlery-amount"></div>';
      if (this.hasGifts)
          html +=
          '<div style="margin-top:1%; font-size: 2rem!important;"><br><label>Cantidad de regalos: <label><input id="swal-gift-amount" style="margin-left:2%;"></div>';
      Swal({
          title: 'Mesa ' + this.commonCodeProvider.getTableNumberToShow(movement),
          text: 'Ingrese estos valores',
          html: html,
          showCancelButton: true,
          cancelButtonText: 'CANCELAR',
          confirmButtonText: 'GUARDAR',
      }).then((res) => {
          if (res.value) {
              let inputVal: any = null;
              let inputVal2: any = null;
              let inputVal3: any = null;
              if (this.store.cutlery)
                  inputVal = (<HTMLInputElement>(
                      document.getElementById('swal-cutlery-price')
                  )).value;
              if (this.store.artisticCutleryFlag)
                  inputVal2 = (<HTMLInputElement>(
                      document.getElementById('swal-artistic-cutlery-amount')
                  )).value;
              if (this.hasGifts)
                  inputVal3 = (<HTMLInputElement>(
                      document.getElementById('swal-gift-amount')
                  )).value;
              try {
                  this.validateCutlery(this.store.cutlery, inputVal);
                  this.validateCutlery(this.store.artisticCutleryFlag, inputVal2);
                  this.validateCutlery(this.hasGifts, inputVal3);
                  if (inputVal && inputVal<inputVal3)
                      throw 'La cantidad de regalos no debe superar la de cubiertos';
                  if (!inputVal && inputVal2 && inputVal2<inputVal3)
                      throw 'La cantidad de regalos no debe superar la de cubiertos';
                  this.tableMovementsProvider
                      .updateTableCutlery(
                          movement,
                          Number(inputVal),
                          inputVal2 ? this.store.artisticCutlery : null,
                          inputVal2 ? inputVal2 : null,
                          inputVal3 ? inputVal3 : null
                      )
                      .then(async (res) => {
                          if (inputVal3) {
                              let grantedGift: any = await this.storeProvider.getGrantedGift(
                                  movement.id
                              );
                              if (grantedGift) {
                                  this.storeProvider.updateGrantedGift(
                                      grantedGift.id,
                                      inputVal3
                                  );
                                  this.cutleryAlertInProgress = false;
                              } else {
                                  grantedGift = {
                                      storeId: this.store.id,
                                      giftId: this.giftUsed.id,
                                      date: this.generalProvider
                                          .getCalculatedTime()
                                          .format('YYYY-MM-DD'),
                                      amount: inputVal3,
                                      tableFamilyId: movement.id,
                                  };
                                  this.storeProvider.addGrantedGift(grantedGift);
                                  this.cutleryAlertInProgress = false;
                              }
                          }
                      });
              } catch (err) {
                  let alert = this.alertCtrl.create({
                      title: 'Error',
                      message: err,
                      buttons: [{
                          text: 'OK',
                          handler: (data) => {
                              setTimeout(() => {
                                  this.cutleryAlertInProgress = false;
                                  this.askForGifts(this.tablesCollectionFamily);
                              }, 1000);
                          },
                      }, ],
                  });
                  return alert.present();
              }
          } else {
              setTimeout(() => {
                  this.cutleryAlertInProgress = false;
                  this.askForGifts(this.tablesCollectionFamily);
              }, 3000);
          }
      });
      if (movement.cutlery)
          (<HTMLInputElement>document.getElementById('swal-cutlery-price')).value =
          movement.cutlery.toString();
      if (movement.artisticCutleryNumber)
          (<HTMLInputElement>(
              document.getElementById('swal-artistic-cutlery-amount')
          )).value = movement.artisticCutleryNumber.toString();
      if (movement.giftsQty)
          (<HTMLInputElement>document.getElementById('swal-gift-amount')).value =
          movement.giftsQty.toString();
  }
  validateCutlery(condition, input) {
      if (condition && !input) {
          throw 'ingrese un valor';
      } else if (input) {
          input = Number(input);
      }
      if (isNaN(input) || (input && input<0)) {
          throw 'El valor debe ser un número mayor o igual a cero';
      }
  }
  openClose(open) {
      const loadCont = open ? 'Ocupando la mesa' : 'Liberando la mesa';
      this.loading.present(loadCont);
      let table = this.selectedTable;
      this.generalProvider.getServerIncremental().then(async (incremental) => {
          if (open) {
              this.tableMovementsProvider
                  .transactionFreeTableByNumber(
                      this.selectedTable.numberId,
                      true,
                      false
                  )
                  .then(
                      (res) => {
                          table.isBusy = false;
                          this.selectedMovement = null;
                          table.isBusy = true;
                          this.listenToSubscription = true;
                          this.loading.dismiss();
                      },
                      (err) => {
                          this.listenToSubscription = true;
                          this.loading.dismiss();
                          Swal({
                              type: 'error',
                              title: 'No se pudo ocupar la mesa',
                              html: '' +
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
                  );
          } else {
              let day = null;
              if (this.selectedMovement != null) {
                  day = moment(
                      this.selectedMovement.openedAt,
                      'DD-MM-YYYY HH:mm'
                  ).format('YYYY-MM-DD HH:mm');
              }
              this.loading.dismiss();
              let toast = this.toastCtrl.create({
                  message: '¡Cambios guardados!',
                  duration: 3000,
                  position: 'middle',
              });
              if (this.selectedMovement) {
                  this.tableMovementsProvider.evaluateCulteryInFamily(
                      this.selectedMovement,
                      null
                  );
                  this.orderProvider.getFamilyOrders(this.selectedMovement);
                  for (let to of this.selectedMovement.tableOpenings) {
                      if (
                          !this.selectedMovement.pending &&
                          ((to.orders && to.orders.length>0) ||
                              this.selectedMovement.hasActiveBookOrders) &&
                          !to.paymentId
                      ) {
                          this.tableMovementsProvider.prepareForCashPayment(to);
                          let pay = this.tableMovementsProvider.calculateTotalToPay(
                              to,
                              this.selectedMovement.hasActiveBookOrders
                          );
                          if (pay>0) {
                              await this.payWithCash(to);
                          }
                      }
                  }
                  this.tableMovementsProvider
                      .transactionFreeTable(this.selectedMovement, false, false)
                      .then((res) => {
                          this.tableMovementsProvider
                              .closeTableOpeningTransaction(this.selectedMovement, this.userProvider.getCurrentUser())
                              .then((res) => {
                                  try {
                                      this.tableMovementsProvider
                                          .batchSendOrdersToServedFam(this.selectedMovement)
                                          .then(() => {
                                              toast.present();
                                              table.isBusy = false;
                                              this.selectedMovement = null;
                                              this.listenToSubscription = true;
                                          });
                                  } catch (err) {
                                      this.listenToSubscription = true;
                                      this.tableMovementsProvider.rollBackcloseTableOpeningTransaction(
                                          this.selectedMovement,
                                          this.userProvider.getCurrentUser()
                                      );
                                  }
                              });
                      });
              } else {
                  this.tableMovementsProvider
                      .transactionFreeTableByNumber(
                          this.selectedTable.numberId,
                          false,
                          false
                      )
                      .then((res) => {
                          toast.present();
                          table.isBusy = false;
                          this.listenToSubscription = true;
                          this.selectedMovement = null;
                      });
              }
          }
      });
  }
  closeTable() {
      let isPayingForAll = false;
      let confirmationCashInProcess;
      let someonPayingForAll;
      this.selectedMovement.tableOpenings.forEach((to) => {
          if (to.confirmationCash) confirmationCashInProcess = true;
          if (to.payingForAll) someonPayingForAll = to.payingForAll;
      });
      if (confirmationCashInProcess) {
          this.commonCodeProvider.showErrorMsg(ERROR_TABLE_IS_ON_PAY_FLOW);
          return;
      }
      if (someonPayingForAll && !someonPayingForAll.closed) {
          isPayingForAll = true;
          Swal({
              type: 'warning',
              title: '¿Desea cerrar la mesa?',
              html: 'El cliente que se encuentra en esta mesa está en proceso de pago, ¿Está seguro de que desea cerrar ésta mesa?.' +
                  '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsOk" type="button" role="button"" class="customSwalBtnRed roundedButton">' +
                  'Aceptar' +
                  '</button>' +
                  '<button id="btnGiveOptionsCancel" type="button" role="button" class="customSwalBtnGreen roundedButton">' +
                  'Cancelar' +
                  '</button><br></div>',
              showCancelButton: false,
              showConfirmButton: false,
          });
          let btn = document.getElementById('btnGiveOptionsOk');
          btn.addEventListener('click', (e: Event) => {
              this.loading.present('actualizando datos...');
              this.tableMovementsProvider
                  .removePayForAll(this.selectedMovement)
                  .then((res) => {
                      let tableFamily: any = res;
                      tableFamily.id = this.selectedMovement.id;
                      this.selectedMovement = tableFamily;
                      Swal.close();
                      this.pendingOrCloseSwal();
                      this.loading.dismiss();
                  });
          });
          let btn2 = document.getElementById('btnGiveOptionsCancel');
          btn2.addEventListener('click', (e: Event) => {
              Swal.close();
          });
      }
      if (!isPayingForAll) this.pendingOrCloseSwal();
  }
  pendingOrCloseSwal() {
      Swal({
          type: 'warning',
          title: '¿Desea cerrar la mesa?',
          html: 'La mesa le aparecerá cerrada al usuario y no podrá abonar por la app si tiene pagos pendientes. Confirme si se efectuará el pago en efectivo o si la mesa fue abandonada, pudiendo luego aplicar la multa correspondiente.' +
              '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsCancel" type="button" role="button"" class="customSwalBtnRed roundedButton">' +
              'Mesa abandonada' +
              '</button>' +
              '<button id="btnGiveOptionsOk" type="button" role="button" class="customSwalBtnGreen roundedButton">' +
              'Paga en efectivo' +
              '</button><br></div>',
          showCancelButton: false,
          showConfirmButton: false,
      });
      let btn = document.getElementById('btnGiveOptionsOk');
      btn.addEventListener('click', (e: Event) => {
          //CLOSE TABLE AND CLOSE TABLE OPENING
          this.openClose(false);
          this.srIntegrationProvider.closeTable(
              this.store,
              this.selectedMovement,
              true
          );
          Swal.close();
          this.printEventProvider.add(Enums.PrintEvents.TABLE_CLOSED, this.selectedMovement.id, null);
      });
      let btn2 = document.getElementById('btnGiveOptionsCancel');
      btn2.addEventListener('click', (e: Event) => {
          this.loading.present('Moviendo mesa a pendientes');
          this.sendToPending();
          this.srIntegrationProvider.closeTable(
              this.store,
              this.selectedMovement,
              true
          );
          Swal.close();
          this.printEventProvider.add(Enums.PrintEvents.TABLE_CLOSED, this.selectedMovement.id, null);
      });
  }
  async payWithCash(to: TableOpening) {
      const total = to.totalToPayWithPropina;
      let paymentId = await this.paymentProvider
          .payWithCash(
              to,
              total,
              PaymentOrderType.TABLE_OPENING,
              this.selectedMovement
          )
          .catch((e) => {
              const error = {
                  error: JSON.stringify(e),
                  userId: this.user.email,
                  page: 'CloseTableCheckoutPage',
                  function: 'payWithCash L101',
                  module: 'adminApp',
              };
              this.logProvider.addError(error);
              this.logProvider.logErrors(error);
              this.logProvider.sendErrorViaEmail(error);
          });
      this.srIntegrationProvider.checkSoftRestPayment(
          this.store,
          to,
          this.selectedMovement
      );
      this.tableMovementsProvider.updateFirebaseIdTableOpeningPayment(
          paymentId,
          this.selectedMovement.id,
          to.id
      );
      let customer: any = await this.userProvider.getCustomerOnce(to.userId);
      to.storeLogoImage = this.store.logoImage;
      this.paymentProvider.add({
          user: customer,
          tableOpening: to,
          tableOpeningFamily: this.selectedMovement,
          paymentId: Number(paymentId),
      });
  }
  async sendToPending() {
      this.listenToSubscription = false;
      this.selectedMovement.pending = true;
      let flag = false;
      if (this.selectedMovement && this.selectedMovement.tableOpenings) {
          await this.orderProvider.getFamilyOrders(this.selectedMovement);
          for (let mov of this.selectedMovement.tableOpenings) {
              if (mov.orders) {
                  for (let order of mov.orders) {
                      if (order.status != Enums.orderStatus.Cancelado && order.status != Enums.orderStatus.Reembolsado) {
                          flag = true;
                      }
                  }
              }
          }
          if (flag) {
              this.tableMovementsProvider.evaluateCulteryInFamily(
                  this.selectedMovement,
                  null
              );
              this.tableMovementsProvider.calculateTotalToPayFamily(
                  this.selectedMovement
              );
              this.tableMovementsProvider
                  .flagTableAsPending(this.selectedMovement, this.userProvider.getCurrentUser())
                  .then((res) => {
                      this.tableMovementsProvider
                          .addPendingTable(this.selectedMovement)
                          .then(
                              (res) => {
                                  this.tableMovementsProvider
                                      .transactionFreeTable(this.selectedMovement, false, false)
                                      .then((res) => {
                                          this.tableMovementsProvider.batchSendOrdersToServedFam(
                                              this.selectedMovement
                                          );
                                          this.userProvider.batchRemoveCurrentFamilyFromUsers(
                                              this.selectedMovement
                                          );
                                          this.listenToSubscription = true;
                                          this.loading.dismiss();
                                      });
                              },
                              (err) => {
                                  this.listenToSubscription = true;
                                  this.loading.dismiss();
                              }
                          );
                  });
          } else {
              this.loading.dismiss();
              this.openClose(false);
          }
      }
  }
  takeTable() {
      this.selectedMovement.waiter = this.user;
      this.tableMovementsProvider.addWaiter(this.selectedMovement);
      this.commonCodeProvider.assignWaiter(
          this.store,
          this.selectedTable.numberId
      );
  }
  changeWaiter() {
      if (
          this.selectedWaiter &&
          (!this.selectedMovement.waiter ||
              (this.selectedMovement.waiter &&
                  this.selectedMovement.waiter != this.selectedWaiter))
      ) {
          this.selectedMovement.waiter = this.selectedWaiter.waiter;
          this.tableMovementsProvider.addWaiter(this.selectedMovement);
          this.commonCodeProvider.assignWaiter(
              this.store,
              this.selectedTable.numberId
          );
      }
  }
  assignTable() {
      if (this.selectedMovement.waiter) {
          this.commonCodeProvider.showConfirmationSwal(
              WARNING_TABLE_ALREADY_HAS_WAITER,
              () => {
                  this.selectRef.open();
              }
          );
      } else {
          this.selectRef.open();
      }
  }
  ionViewWillLeave() {
      this.events.unsubscribe('foundNewMovement');
      if (this.subscriptions) {
          for (let sub of this.subscriptions) sub.unsubscribe();
      }
  }
  selectTable(table) {
      this.notificationBadgesProvider.resetBadge('tableActivity');
      this.selectedTable = table;
      this.checkIfMovement();
  }
  async checkIfMovement() {
      if (!this.selectedTable) return;
      this.searchingData = this.selectedTable.hasMovement ? true : false;
      if (this.tablesCollectionFamily && this.tablesCollectionFamily.length>0) {
          let mov = this.tablesCollectionFamily.filter(
              (m) => m.tableNumberId == this.selectedTable.numberId && !m.closed
          );
          mov.sort(function(a, b) {
              if (a.openedAt<b.openedAt) {
                  return 1;
              }
              if (a.openedAt>b.openedAt) {
                  return -1;
              }
              return 0;
          });
          if (mov && mov[0] && !mov[0].closed) {
              this.selectedMovement = mov[0];
              await this.getFamilyOrders();
              this.searchingData = false;
              if (this.selectedTable && this.selectedTable.notification) {
                  return this.generalProvider
                      .getServerIncremental()
                      .then((incremental) => {
                          this.storeProvider.updateTableNotification(
                              this.store,
                              this.selectedMovement.tableNumberId,
                              incremental
                          );
                          this.logProvider.addError({
                              newStore: this.store,
                              storeId: this.store.id,
                              userMail: this.userProvider.getCurrentUser().email,
                              timeStamp: new Date(),
                              page: 'restoactivity 466',
                              time: this.generalProvider
                                  .getCalculatedTime()
                                  .format('YYYY-MM-DD HH:mm'),
                          });
                      });
              }
              this.changeTableNum = this.selectedMovement.tableNumberId;
              var rightNow = this.generalProvider.getCalculatedTime();
              var endTime = rightNow;
              if (this.selectedMovement.closed) {
                  endTime = moment(
                      this.selectedMovement.closedAt,
                      'DD-MM-YYYY HH:mm:ss'
                  );
              }
              var startedAt = moment(
                  this.selectedMovement.openedAt,
                  'YYYY-MM-DD HH:mm:ss'
              );
              var differenceInHours = Math.floor(
                  endTime.diff(startedAt, 'minutes', true) / 60
              );
              var differenceInMinutes = (
                  endTime.diff(startedAt, 'minutes', true) % 60
              ).toFixed();
              if (Number(differenceInMinutes)<10) {
                  differenceInMinutes = '0' + differenceInMinutes;
              }
              this.timeInTable = differenceInHours + ':' + differenceInMinutes;
          } else {
              this.selectedMovement = null;
              if (this.selectedTable && this.selectedTable.notification) {
                  return this.generalProvider
                      .getServerIncremental()
                      .then((incremental) => {
                          this.storeProvider.updateTableNotification(
                              this.store,
                              this.selectedTable.numberId,
                              incremental
                          );
                          this.logProvider.addError({
                              newStore: this.store,
                              storeId: this.store.id,
                              userMail: this.userProvider.getCurrentUser().email,
                              timeStamp: new Date(),
                              page: 'restoactivity 493',
                              time: this.generalProvider
                                  .getCalculatedTime()
                                  .format('YYYY-MM-DD HH:mm'),
                          });
                      });
              }
              this.searchingData = false;
          }
      } else {
          this.searchingData = false;
      }
  }
  async getFamilyOrders() {
      if (this.selectedMovement) {
          this.selectedOrderArray = this.orders.filter((o) => {
              return o.tableOpeningFamilyId == this.selectedMovement.id;
          });
          await this.orderProvider.getFamilyOrders(this.selectedMovement);
      }
  }
  async viewMovement() {
      if (
          this.selectedMovement &&
          this.selectedTable &&
          this.selectedTable.hasMovement
      ) {
          let modal = this.modalCtrl.create(
              ADMIN_PAGES.MODAL_RESTO_ACTIVITY_PAGE, {
                  tableOpeningFamily: this.selectedMovement
              }, {
                  cssClass: 'modal-align-left'
              }
          );
          modal.onDidDismiss((data) => {
              if (data != null) {
                  if (data.goToOrders == true) {
                      this.nav.setRoot(ADMIN_PAGES.ORDER_PAGE, {
                          order: data.order
                      });
                  }
                  if (data.createAddOrderModal) {
                      let modal = this.modalCtrl.create(
                          ADMIN_PAGES.MODAL_ADD_ORDER_PAGE, {
                              tableOpening: data.tableOpening,
                              tableOpeningFamilyRef: data.tableOpeningFamilyRef,
                          }
                      );
                      modal.present();
                  }
              }
          });
          modal.present();
          if (
              !this.hasGifts &&
              (((this.store.cutlery || this.store.culteryPrice) &&
                      !this.selectedMovement.cutlery) ||
                  (this.store.artisticCutleryFlag &&
                      !this.selectedMovement.artisticCutleryNumber))
          )
              this.setCutlery(this.selectedMovement);
      }
  }
  viewLog() {
      let modal = this.modalCtrl.create(ADMIN_PAGES.MODAL_LOG_PAGE, {
          activity: this.selectedMovement.activityLog,
      });
      modal.onDidDismiss(() => {});
      modal.present();
  }
  changeResolution() {
      document.documentElement.style.setProperty(
          '--dividend',
          this.resValue + ''
      );
  }
  goToOrders(order) {
      this.nav.push(ADMIN_PAGES.ORDER_PAGE, {
          order: order
      });
  }
  getWaiters() {
      if (this.storeTables) {
          this.storeTables.forEach((table) => {
              if (table && table.hasMovement && table.hasWaiter) {
                  let mov = this.getTableMovementForTable(table.numberId);
                  table.myTable =
                      mov && mov.waiter && mov.waiter.email == this.user.email;
              }
          });
      }
  }
  getTableMovementForTable(numberId) {
      let movementRet;
      this.tablesCollectionFamily.forEach((movement) => {
          if (movement && movement.tableNumberId == numberId)
              movementRet = movement;
      });
      return movementRet;
  }
  initializeFeedback() {
      if (
          this.store &&
          this.store.storeFeedbacks &&
          this.store.storeFeedbacks.length>0
      ) {
          this.store.storeFeedbacks.forEach((feedback) => {
              this.foodAverage += feedback.foodQuality;
              this.serviceAverage += feedback.serviceSpeed;
              this.priceAverage += feedback.price;
              this.hygieneAverage += feedback.storeHygiene;
          });
          this.foodAverage = Number(
              (this.foodAverage / this.store.storeFeedbacks.length).toFixed(2)
          );
          this.serviceAverage = Number(
              (this.serviceAverage / this.store.storeFeedbacks.length).toFixed(2)
          );
          this.priceAverage = Number(
              (this.priceAverage / this.store.storeFeedbacks.length).toFixed(2)
          );
          this.hygieneAverage = Number(
              (this.hygieneAverage / this.store.storeFeedbacks.length).toFixed(2)
          );
      }
  }
  printTest() {
      this.printProvider.printTest();
  }
  showReviews() {
      const modal = this.modalCtrl.create(ADMIN_PAGES.REVIEWS_MODAL_PAGE, {
          feedbacks: this.store.storeFeedbacks,
      });
      return modal.present();
  }
  
}