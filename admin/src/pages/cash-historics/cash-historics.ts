import { Component } from '@angular/core';
import { IonicPage, NavController, NavParams } from 'ionic-angular';
import { Subscription } from 'rxjs';
import { MovementType } from '../../app/enums';
import { CashMovement } from '../../models/cashMovement';
import { CashRegisterGlobal } from '../../models/cashRegisterGlobal';
import { DeliveryBike } from '../../models/deliveryBike';
import { Store } from '../../models/store';
import { CashRegisterProvider } from '../../providers/cashRegister/cashRegister';
import { ADMIN_PAGES } from '../../providers/pages';
import { StoreProvider } from '../../providers/store/store';

@IonicPage()
@Component({
  selector: 'page-cash-historics',
  templateUrl: 'cash-historics.html',
})
export class CashHistoricsPage {
  allCashRegisters: Array<CashRegisterGlobal>;
  store: Store;
  title: string = 'Historico de cajas';
  subscriptions: Array<Subscription> = [];
  allCashRegisterMovements: Array<CashMovement>;
  deliveriesWithMovements: Array<any>;

  constructor(public navCtrl: NavController, public navParams: NavParams,
    private cashRegisterProvider: CashRegisterProvider, private storeProvider: StoreProvider) {
    this.store = this.storeProvider.getCurrent();
  }

  ionViewWillLoad() {
    let sub;
    if (this.navParams.get('delivery')) {
      this.title = 'Cajas de delivery';
      sub = this.cashRegisterProvider.getAllCashMovementsForDay(this.store.currentCashRegister.id).subscribe(res => {
        this.allCashRegisterMovements = res;
        this.filterAndGroupByDeliveries();
      })
    } else {
      sub = this.cashRegisterProvider.getHistorical().subscribe(res => {
        if (this.store.currentCashRegister) {
          res = res.filter(c => {
            return c.id != this.store.currentCashRegister.id;
          })
        }
        this.allCashRegisters = res;
      })
    }
    this.subscriptions.push(sub);
  }

  filterAndGroupByDeliveries() {
    this.deliveriesWithMovements = [];
    for (let mov of this.allCashRegisterMovements) {
      if (mov.delivery) {
        this.searchAndInsert(mov);
      }
    }
  }

  searchAndInsert(mov) {
    let found = this.deliveriesWithMovements.find(d => { return mov.delivery.identification == d.delivery.identification });
    if (found) {
      found.movements.push(mov);
    } else {
      this.deliveriesWithMovements.push({ delivery: mov.delivery, movements: [mov] })
    }
  }

  ionViewWillLeave() {
    for (let sub of this.subscriptions) sub.unsubscribe();
  }

  seeCashRegister(cashRegister) {
    this.navCtrl.push(ADMIN_PAGES.CASH_REGISTER_PAGE, { historics: cashRegister })
  }

  seeDeliveryMovements(deli){
    this.navCtrl.push(ADMIN_PAGES.CASH_REGISTER_DELIVERY, { delivery: deli })
  }

}
