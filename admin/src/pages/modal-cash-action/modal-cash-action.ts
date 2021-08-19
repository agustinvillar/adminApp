import { Component } from '@angular/core';
import { Events, IonicPage, ModalController, NavController, NavParams, ViewController } from 'ionic-angular';
import { Subscription } from 'rxjs';
import { CashRegister } from '../../models/cashRegister';
import { DeliveryBike } from '../../models/deliveryBike';
import { User } from '../../models/user';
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
  selectedWaiter: User;
  waiters: Array<User>;

  constructor(public navCtrl: NavController, public navParams: NavParams,
    private modalCtrl: ModalController, private cashRegisterProvider: CashRegisterProvider,
    private commonProvider: CommonCodeProvider, private loadingProvider: LoadingProvider,
    public viewCtrl: ViewController, public events: Events, private userProvider: UserProvider,
    private storeProvider: StoreProvider) {
    super(viewCtrl, events)
    this.isAdding = this.navParams.get('isAdding');
    this.cashRegister = this.cashRegisterProvider.getCurrentCashRegister();
    let sub1 = this.userProvider.getDeliveryBikes().subscribe(res => {
      this.bikes = res;
    });
    let sub2 = this.userProvider
      .getWaiters(this.storeProvider.getCurrent().id)
      .subscribe((users) => {
        this.waiters = users;
      });
    this.subscriptions = [sub1, sub2];
  }

  async addMovement() {
    try {
      if (!this.total) throw 'Ingrese un valor';
      await this.loadingProvider.present("Agregando movimiento...");
      await this.cashRegisterProvider.addBasicMovement(this.cashRegister, Number(this.total), this.description, this.isAdding, this.selectedBike, this.selectedWaiter).catch(err => {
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

  dismiss() {
    for (let sub of this.subscriptions) sub.unsubscribe();
    this.viewCtrl.dismiss();
  }
}
