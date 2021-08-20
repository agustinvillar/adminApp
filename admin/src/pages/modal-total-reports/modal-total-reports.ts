import { Component } from '@angular/core';
import { IonicPage, NavController, NavParams, ViewController } from 'ionic-angular';
import { MovementType } from '../../app/enums';
import { CashMovement } from '../../models/cashMovement';

/**
 * Generated class for the ModalTotalReportsPage page.
 *
 * See https://ionicframework.com/docs/components/#navigation for more info on
 * Ionic pages and navigation.
 */

@IonicPage()
@Component({
  selector: 'page-modal-total-reports',
  templateUrl: 'modal-total-reports.html',
})
export class ModalTotalReportsPage {
  allMovements: Array<CashMovement>;
  payMethods: any = [];

  constructor(public navCtrl: NavController, public navParams: NavParams,
    private viewCtrl: ViewController) {
    this.allMovements = this.navParams.get('movements');
    this.sortMovements();
  }

  sortMovements() {
    let found;
    for (let movement of this.allMovements) {
      found = this.payMethods.find(p => { return movement.paymentMethod && p.id == movement.paymentMethod.id });
      if (found) {
        found.totalPayment += this.checkIfPayment(movement, false) ? movement.amount : 0;
        found.totalPaymentDevolution += this.checkIfPayment(movement, true) ? movement.amount : 0;
        found.totalDeposit += this.checkIfManual(movement, false) ? movement.amount : 0;
        found.totalWithdrawal += this.checkIfManual(movement, true) ? movement.amount : 0;
      } else {
        if (movement.paymentMethod) {
          let payMethod = movement.paymentMethod.cash ? 'Efectivo' : movement.paymentMethod.acquirer + ' - ' + movement.paymentMethod.method + ' - ' + movement.paymentMethod.cardName;
          this.payMethods.push({
            payMethod: payMethod,
            id: movement.paymentMethod.id,
            totalPayment: this.checkIfPayment(movement, false) ? movement.amount : 0,
            totalPaymentDevolution: this.checkIfPayment(movement, true) ? movement.amount : 0,
            totalDeposit: this.checkIfManual(movement, false) ? movement.amount : 0,
            totalWithdrawal: this.checkIfManual(movement, true) ? movement.amount : 0
          })
        }
      }
    }
  }

  checkIfPayment(movement, devolution) {
    if (movement.movementType == MovementType.MENOO_TABLE ||
      movement.movementType == MovementType.MENOO_TAKE_AWAY ||
      movement.movementType == MovementType.DELIVERY ||
      movement.movementType == MovementType.TABLE ||
      movement.movementType == MovementType.TAKE_AWAY) {
      if (devolution == movement.isDevolution) return true
    }
    return false;
  }

  checkIfManual(movement, devolution) {
    if (movement.movementType == MovementType.WITHDRAWAL ||
      movement.movementType == MovementType.DEPOSIT) {
      if (devolution == movement.isDevolution) return true
    }
    return false;
  }



  dismiss() {
    this.viewCtrl.dismiss();
  }

}
