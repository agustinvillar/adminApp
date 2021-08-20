import { Component } from '@angular/core';
import { IonicPage, ModalController, NavController, NavParams } from 'ionic-angular';
import { Subscription } from 'rxjs';
import { MovementType } from '../../app/enums';
import { CashMovement } from '../../models/cashMovement';
import { CashRegister } from '../../models/cashRegister';
import { Store } from '../../models/store';
import { CashRegisterProvider } from '../../providers/cashRegister/cashRegister';
import { CommonCodeProvider } from '../../providers/common-code/common-code';
import { MSG_LEAVE_WITHOUT_CLOSE_CASH } from '../../providers/errors';
import { LoadingProvider } from '../../providers/loading/loading';
import { ADMIN_PAGES } from '../../providers/pages';
import { StoreProvider } from '../../providers/store/store';
import { UserProvider } from '../../providers/user/user';


@IonicPage()
@Component({
  selector: 'page-close-cash-register',
  templateUrl: 'close-cash-register.html',
})
export class CloseCashRegisterPage {
  cashRegister: CashRegister;
  readOnly: boolean;
  closingDay: boolean;
  store: Store;
  allCashRegisterMovements: Array<CashMovement>;
  cashRegisterTotal: number = 0;
  allPayMethodTotals: any = [];
  subjectSubscription: Subscription;
  devolutionTotal: number = 0;
  withDrawalTotal: number = 0;
  depositTotal: number = 0;
  total: number = 0;
  totalToReturn: number = 0;

  deliveryTotal: number = 0;
  taTotal: number = 0;
  tableTotal: number = 0;

  tableMovements: Array<CashMovement>;
  deliveryMovements: Array<CashMovement>;
  takeAwayMovements: Array<CashMovement>;

  reportsGroup: Array<{ movements: Array<CashMovement>, Key: string, Total: any }>;
  reportMovements: Array<CashMovement>;
  canLeave: boolean = false;


  constructor(public navCtrl: NavController, public navParams: NavParams,
    private cashRegisterProvider: CashRegisterProvider, private storeProvider: StoreProvider,
    private commonProvider: CommonCodeProvider, private loadingProvider: LoadingProvider,
    private userProvider: UserProvider, private modalCtrl: ModalController) {
    this.loadingProvider.present("cargando...");
    this.store = this.storeProvider.getCurrent();
    this.cashRegister = this.navParams.get('cashRegister');
    this.closingDay = this.navParams.get('closingDay');
    this.readOnly = this.navParams.get('readOnly');
    if (!this.closingDay) {
      if (this.cashRegister) this.generateTotalsRegister();
    } else this.generateTotalsDay();
    this.loadingProvider.dismiss();
  }


  resetFields() {
    this.cashRegisterTotal = 0;
    this.devolutionTotal = 0;
    this.withDrawalTotal = 0;
    this.depositTotal = 0;
    this.deliveryTotal = 0;
    this.taTotal = 0;
    this.tableTotal = 0;
    this.total = 0;
    this.totalToReturn = 0;
    this.allPayMethodTotals = this.commonProvider.cloneArray(this.store.payMethods);
    this.tableMovements = [];
    this.takeAwayMovements = [];
    this.deliveryMovements = [];
  }


  generateTotalsRegister() {
    this.cashRegisterProvider.getAllCashMovementsForRegister(this.cashRegister.id).subscribe(res => {
      this.resetFields();
      this.allCashRegisterMovements = res;
      this.generateTotals();
    })
  }

  generateTotalsDay() {
    this.cashRegisterProvider.getAllCashMovementsForDay(this.store.currentCashRegister.id).subscribe(res => {
      this.resetFields();
      this.allCashRegisterMovements = res;
      this.generateTotals();
    })
  }

  generateTotals() {
    for (let movement of this.allCashRegisterMovements) {
      if (movement.movementType == MovementType.DEPOSIT) {
        this.depositTotal += movement.amount
        this.cashRegisterTotal += movement.amount;
        this.total += movement.amount;
        if (movement.servicePerson || movement.delivery)
          this.totalToReturn += movement.amount;
      }
      else if (movement.movementType == MovementType.WITHDRAWAL) {
        this.cashRegisterTotal -= movement.amount;
        this.withDrawalTotal -= movement.amount;
        this.total -= movement.amount;
        if (movement.servicePerson || movement.delivery)
          this.totalToReturn -= movement.amount;
      } else {
        this.evaluateTypeAndInsert(movement);
        if (movement.paymentMethod.cash) {
          if (movement.isDevolution) {
            this.devolutionTotal -= movement.amount;
            this.cashRegisterTotal -= movement.amount;
            this.total -= movement.amount;
          } else {
            this.cashRegisterTotal += movement.amount;
            this.total += movement.amount;
          }
        } else {
          this.searchAndInsert(movement)
        }
      }
    }
    this.loadingProvider.dismiss();

  }

  evaluateTypeAndInsert(movement: CashMovement) {
    switch (movement.movementType) {
      case MovementType.DELIVERY:
        this.deliveryMovements.push(movement);
        if (movement.isDevolution) this.deliveryTotal -= movement.amount;
        else this.deliveryTotal += movement.amount;
        break;
      case MovementType.TAKE_AWAY:
        this.takeAwayMovements.push(movement);
        if (movement.isDevolution) this.taTotal -= movement.amount;
        else this.taTotal += movement.amount;
        break;
      case MovementType.TABLE:
        this.tableMovements.push(movement);
        if (movement.isDevolution) this.tableTotal -= movement.amount;
        else this.tableTotal += movement.amount;
        break;
    }
  }

  searchAndInsert(movement) {
    for (let pMethod of this.allPayMethodTotals) {
      if (movement.paymentMethod.id == pMethod.id) {
        if (!pMethod.total) pMethod.total = 0;
        if (movement.isDevolution) {
          pMethod.total -= movement.amount;
          this.total -= movement.amount;
        } else {
          pMethod.total += movement.amount;
          this.total += movement.amount;
        }
      }
    }
  }

  seeReports() {
    this.modalCtrl.create(ADMIN_PAGES.MODAL_TOTAL_REPORTS, {
      movements: this.allCashRegisterMovements,
    }).present();
  }

  viewMovements() {
    this.reportMovements = this.allCashRegisterMovements;
  }

  async cancelClosing() {
    await this.loadingProvider.present("Cancelando cierre...");
    await this.cashRegisterProvider.isClosingCashRegister(this.cashRegister.id, false);
    this.canLeave = true;
    this.navCtrl.pop();
    await this.loadingProvider.dismiss();
  }

  ionViewWillLeave() {
    if (this.subjectSubscription) this.subjectSubscription.unsubscribe();
  }

  async ionViewCanLeave(): Promise<boolean> {
    if (!this.canLeave && !this.closingDay && !this.readOnly) {
      return new Promise<boolean>((resolve) => {
        return this.commonProvider.showConfirmationSwal(MSG_LEAVE_WITHOUT_CLOSE_CASH, () => { resolve(true) }, () => { resolve(false) })
      });
    } else return true;
  }

  async closeCash() {
    debugger;
    await this.loadingProvider.present("cerrando caja...");
    await this.cashRegisterProvider.transactionCloseCashRegister(this.cashRegister).catch(err => {
      this.loadingProvider.dismiss();
      this.commonProvider.showErrorMsg('Ha ocurrido un error');
    })
    this.canLeave = true;
    this.navCtrl.pop();
    await this.loadingProvider.dismiss();
  }

  async closeDay() {
    try {
      await this.loadingProvider.present('cerrando el día...');
      this.cashRegisterProvider.transactionCloseCashRegisterGlobal(this.userProvider.getCurrentUser());
      this.loadingProvider.dismiss();
      this.navCtrl.pop();
    } catch (err) {
      this.commonProvider.showErrorMsg(err);
      this.loadingProvider.dismiss();
    }
  }




  seeDeliveryCash() {
    this.navCtrl.push(ADMIN_PAGES.CASH_HISTORICS, { delivery: true });
  }

}
