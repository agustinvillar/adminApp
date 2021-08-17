import { Component } from '@angular/core';
import { Events, IonicPage, ModalController, NavController, NavParams, ViewController } from 'ionic-angular';
import { Subscription } from 'rxjs';
import { MovementType } from '../../app/enums';
import { CashMovement } from '../../models/cashMovement';
import { CashRegister } from '../../models/cashRegister';
import { DeliveryBike } from '../../models/deliveryBike';
import { Store } from '../../models/store';
import { CashRegisterProvider } from '../../providers/cashRegister/cashRegister';
import { CommonCodeProvider } from '../../providers/common-code/common-code';
import { LoadingProvider } from '../../providers/loading/loading';
import { StoreProvider } from '../../providers/store/store';
import { UserProvider } from '../../providers/user/user';
import { ModalPage } from '../abstracts/modal';

@IonicPage()
@Component({
  selector: 'page-modal-cash-action',
  templateUrl: 'modal-cash-action.html',
})
export class ModalCashActionPage extends ModalPage {
  cashRegister: CashRegister;
  isAdding: boolean;
  total: number = 0;
  description: string = "";
  subscriptions: Array<Subscription> = [];
  bikes: Array<DeliveryBike>;
  selectedBike: DeliveryBike;
  allCashRegisterMovements: Array<CashMovement>;
  store: Store;

  constructor(public navCtrl: NavController, public navParams: NavParams,
    private modalCtrl: ModalController, private cashRegisterProvider: CashRegisterProvider,
    private commonProvider: CommonCodeProvider, private loadingProvider: LoadingProvider,
    public viewCtrl: ViewController, public events: Events, private userProvider: UserProvider,
    private storeProvider: StoreProvider) {
    super(viewCtrl, events)
    this.isAdding = this.navParams.get('isAdding');
    this.store = this.storeProvider.getCurrent();
    this.cashRegister = this.cashRegisterProvider.getCurrentCashRegister();
    let sub1 = this.userProvider.getDeliveryBikes().subscribe(res => {
      this.bikes = res;
    });
    let sub2 = this.cashRegisterProvider.getAllCashMovementsForDay(this.store.currentCashRegister.id).subscribe(res => {
      this.allCashRegisterMovements = res;
    })
    this.subscriptions = [sub1, sub2];
  }

  async addMovement() {
    try {
      if (!this.total) throw 'Ingrese un valor';
      await this.loadingProvider.present("Agregando movimiento...");
      let amount = this.checkIfDeliveryAndCalculateTotal(Number(this.total));
      await this.cashRegisterProvider.addBasicMovement(this.cashRegister, amount, this.description, this.isAdding, this.selectedBike).catch(err => {
        this.commonProvider.showErrorMsg('Ha ocurrido un error');
        this.loadingProvider.dismiss();
      })
      await this.loadingProvider.dismiss();
      this.dismiss();
    } catch (err) {
      this.loadingProvider.dismiss();
      this.commonProvider.showErrorMsg(err);
    }
  }


  checkIfDeliveryAndCalculateTotal(amount) {
    if (this.selectedBike && this.isAdding) {
      let allMovements = this.allCashRegisterMovements.filter(mov => {
        return mov.delivery && mov.delivery.identification == this.selectedBike.identification;
      })
      if (allMovements) {
        let totaToReturn = this.calculateDevolutionAmount(allMovements);
        let endValue = amount - totaToReturn;
        if (endValue > 0) return endValue;
        else return 0;
      } 
      return amount;
    }
    return amount;
  }

  calculateDevolutionAmount(movements) {
    let devolutionAmount = 0;
    for (let mov of movements) {
      if (mov.isDevolution) devolutionAmount += mov.amount;
      else if (mov.movementType == MovementType.DELIVERY) {
        devolutionAmount += mov.amount;
      } else if (mov.movementType == MovementType.DEPOSIT) {
        devolutionAmount -= mov.amount;
      }
    }
    return devolutionAmount;
  }


  dismiss() {
    for (let sub of this.subscriptions) sub.unsubscribe();
    this.viewCtrl.dismiss();
  }
}
