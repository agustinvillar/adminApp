import { Component } from '@angular/core';
import { NavController, NavParams } from 'ionic-angular';
import { CashMovement } from '../../models/cashMovement';
import { CashRegister } from '../../models/cashRegister';
import { Store } from '../../models/store';
import { CashRegisterProvider } from '../../providers/cashRegister/cashRegister';
import { CommonCodeProvider } from '../../providers/common-code/common-code';
import { StoreProvider } from '../../providers/store/store';

/**
 * Generated class for the CloseCashRegisterPage page.
 *
 * See https://ionicframework.com/docs/components/#navigation for more info on
 * Ionic pages and navigation.
 */

@Component({
  selector: 'page-close-cash-register',
  templateUrl: 'close-cash-register.html',
})
export class CloseCashRegisterPage {
  cashRegister: CashRegister;
  store: Store;
  allCashRegisterMovements: Array<CashMovement>;
  cashRegisterTotal: number = 0;
  allPayMethodTotals: any = [];


  constructor(public navCtrl: NavController, public navParams: NavParams,
    private cashRegisterProvider: CashRegisterProvider, private storeProvider: StoreProvider,
    private commonProvider: CommonCodeProvider) {
    this.store = this.storeProvider.getCurrent();
    this.cashRegister = this.navParams.get('cashRegister');
    if(this.cashRegister) this.generateTotals();
  }



  generateTotals() {
    this.cashRegisterTotal = 0;
    this.allPayMethodTotals = this.commonProvider.cloneArray(this.store.payMethods);
    this.cashRegisterProvider.getAllCashMovementsForTheDay(this.cashRegister.id).subscribe(res => {
      this.allCashRegisterMovements = res;
      for (let movement of this.allCashRegisterMovements) {
       
        if(movement.paymentMethod){
          if (movement.paymentMethod.cash) {
            this.cashRegisterTotal += movement.amount;
          } else {
            this.searchAndInsert(movement)
          }
        }else{
          this.cashRegisterTotal += movement.amount;
        }
      }
    })
  }

  searchAndInsert(movement) {
    for (let pMethod of this.allPayMethodTotals) {
      if (movement.paymentMethod.id == pMethod.id) {
        if (!pMethod.total) pMethod.total = 0;
        pMethod.total += movement.amount;
      }
    }
  }

}
