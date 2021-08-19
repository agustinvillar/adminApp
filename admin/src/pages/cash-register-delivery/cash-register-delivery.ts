import { Component } from '@angular/core';
import { IonicPage, NavController, NavParams } from 'ionic-angular';
import { MovementType } from '../../app/enums';
import { CashMovement } from '../../models/cashMovement';
import { DeliveryBike } from '../../models/deliveryBike';
import { User } from '../../models/user';

/**
 * Generated class for the CashRegisterDeliveryPage page.
 *
 * See https://ionicframework.com/docs/components/#navigation for more info on
 * Ionic pages and navigation.
 */

@IonicPage()
@Component({
  selector: 'page-cash-register-delivery',
  templateUrl: 'cash-register-delivery.html',
})
export class CashRegisterDeliveryPage {
  cash: { delivery?: DeliveryBike, servicePerson?: User, movements: Array<CashMovement> };
  title = "";
  totalDaily = 0;
  totalToReturn = 0;

  constructor(public navCtrl: NavController, public navParams: NavParams) {
    this.cash = this.navParams.get('delivery');
    if (!this.cash) this.cash = this.navParams.get('waiter');
    if (this.cash && this.cash.delivery) {
      this.title = this.cash.delivery.name;
    } else if(this.cash.servicePerson){
      this.title = this.cash.servicePerson.name;
    }
    this.calculateTotals();
  }

  calculateTotals() {
    this.totalDaily = 0;
    this.totalToReturn = 0;
    for (let mov of this.cash.movements) {
      if (mov.isDevolution) this.totalToReturn += mov.amount;
      else if (mov.movementType == MovementType.DEPOSIT) {
        this.totalToReturn -= mov.amount;
      }
    }
  }

}
