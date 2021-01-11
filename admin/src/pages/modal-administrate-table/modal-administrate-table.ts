import { Component, ViewChild } from '@angular/core';
import { NavController, NavParams, ViewController, Events } from 'ionic-angular';
import { ModalPage } from '../abstracts/modal';
import * as error from '../../providers/errors';
import { Store } from '../../models/store';
import { StoreProvider } from '../../providers/store/store';
import { CommonCodeProvider } from '../../providers/common-code/common-code';
import { UserProvider } from '../../providers/user/user';
import { User } from '../../models/user';
import { TableMovementsProvider } from '../../providers/tableMovements/tableMovements';
import { AdminOrdersProvider } from '../../providers/adminOrders/adminOrders';
import { DiscountType } from '../../app/enums';

/**
 * Generated class for the ModalAdministrateTablePage page.
 *
 * See https://ionicframework.com/docs/components/#navigation for more info on
 * Ionic pages and navigation.
 */
@Component({
  selector: 'page-modal-administrate-table',
  templateUrl: 'modal-administrate-table.html',
})
export class ModalAdministrateTablePage extends ModalPage {
  pplQtyText = error.pplQtyText;
  cutleryNumText = error.cutleryNumText;
  artisticCutleryNumText = error.artisticCutleryNumText;
  manualTable: boolean;
  loseFocus: boolean = false;
  tableToEvaluate: any;
  store: Store;
  waiters: Array<User>;
  discountArray: Array<
  {
    name: string,
    type: DiscountType,
    number: number,
  }> = [];


  constructor(public navCtrl: NavController, public navParams: NavParams,
    public viewCtrl: ViewController, public events: Events,
    private storeProvider: StoreProvider, private commonProvider: CommonCodeProvider,
    private userProvider: UserProvider, private tableProvider: TableMovementsProvider, 
    private adminOrdersProvider:AdminOrdersProvider) {
    super(viewCtrl, events)
  }

  ngAfterViewChecked() {
    // if (this.tableToEvaluate && !this.loseFocus) {
    //   if (this.guestInput) {
    //     this.guestInput.setFocus()
    //   }
    // }
  }

  canLoseFocus() {
    this.loseFocus = true;
  }

  ionViewDidLoad() {
    this.store = this.storeProvider.getCurrent();
    this.tableToEvaluate = this.navParams.get('tableFamily');
    this.manualTable = this.navParams.get('manual');
    this.userProvider.getWaitersOnce(this.store.id).then(res => {
      let aux: any = res;
      this.waiters = aux;
    });
  }

  validateFields() {
    this.commonProvider.validateCutlery(this.store.cutlery, this.tableToEvaluate.cutlery, error.cutleryNumText);
    this.commonProvider.validateCutlery(this.store.artisticCutleryFlag, this.tableToEvaluate.artisticCutleryNumber, error.artisticCutleryNumText);
    if (this.store.mandatoryGuestQty) {
      this.commonProvider.validatePositiveNumber(this.tableToEvaluate.guestQuantity, error.pplQtyText);
    }
    if (this.store.mandatoryWaiter && !this.tableToEvaluate.waiter && this.waiters && this.waiters.length) {
      throw error.SELECT_WAITER;
    }
    this.tableToEvaluate.cutlery = Number(this.tableToEvaluate.cutlery);
    this.tableToEvaluate.artisticCutlery = this.store.artisticCutlery;
    this.tableToEvaluate.artisticCutleryNumber = Number(this.tableToEvaluate.artisticCutleryNumber);
  }

  dismiss() {
    this.viewCtrl.dismiss();
  }

  ionViewCanLeave() {
    try {
      this.validateFields();
      if (!this.manualTable) {
        this.tableProvider.updateTableCutlery(this.tableToEvaluate, this.tableToEvaluate.cutlery, this.tableToEvaluate.artisticCutlery, this.tableToEvaluate.artisticCutleryNumber);
        this.tableProvider.addWaiter(this.tableToEvaluate);
        this.tableProvider.updateGuestQty(this.tableToEvaluate);
      } else {
        this.adminOrdersProvider.updateOrder(this.tableToEvaluate);
      }
      return true;
    } catch (err) {
      this.commonProvider.showErrorMsg(err);
      return false;
    }
  }

}
