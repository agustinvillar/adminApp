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
import { LoadingProvider } from '../../providers/loading/loading';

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
    }>;


  constructor(public navCtrl: NavController, public navParams: NavParams,
    public viewCtrl: ViewController, public events: Events,
    private storeProvider: StoreProvider, private commonProvider: CommonCodeProvider,
    private userProvider: UserProvider, private tableProvider: TableMovementsProvider,
    private adminOrdersProvider: AdminOrdersProvider, public loadingProvider:LoadingProvider) {
    super(viewCtrl, events)
  }

  setDiscounts(discounts) {
    this.loadingProvider.present('guardando descuentos...');
    this.tableToEvaluate.discounts = discounts;
    this.adminOrdersProvider.updateDiscounts(this.tableToEvaluate).then(res=>{
      this.loadingProvider.dismiss();
    }).catch(err=>{
      this.loadingProvider.dismiss();
    })
  }

  canLoseFocus() {
    this.loseFocus = true;
  }

  ionViewDidLoad() {
    this.store = this.storeProvider.getCurrent();
    this.tableToEvaluate = this.navParams.get('tableFamily');
    this.manualTable = this.navParams.get('manual');
    if (this.manualTable) this.discountArray = this.tableToEvaluate.discounts ? this.tableToEvaluate.discounts : [];
    this.userProvider.getWaitersOnce(this.store.id).then(res => {
      let aux: any = res;
      this.waiters = aux;
    });
  }

  validateFields() {
    this.commonProvider.validateCutlery(this.store.mandatoryCutlery, this.tableToEvaluate.cutlery, error.cutleryNumText);
    this.commonProvider.validateCutlery(this.store.mandatoryArtisticCutlery, this.tableToEvaluate.artisticCutleryNumber, error.artisticCutleryNumText);
    if (this.store.mandatoryGuestQty) {
      this.commonProvider.validatePositiveNumber(this.tableToEvaluate.guestQuantity, error.pplQtyText);
      this.tableToEvaluate.guestQuantity = Number(this.tableToEvaluate.guestQuantity);
    }
    if (this.store.mandatoryWaiter && !this.tableToEvaluate.waiter && this.waiters && this.waiters.length) {
      throw error.SELECT_WAITER;
    }
    if(this.tableToEvaluate.cutlery) this.tableToEvaluate.cutlery = Number(this.tableToEvaluate.cutlery);
    if(this.store.artisticCutlery)this.tableToEvaluate.artisticCutlery = this.store.artisticCutlery;
    if(this.tableToEvaluate.artisticCutleryNumber) this.tableToEvaluate.artisticCutleryNumber = Number(this.tableToEvaluate.artisticCutleryNumber);
  }

  dismiss() {
    this.viewCtrl.dismiss();
  }

  ionViewCanLeave() {
    try {
      this.validateFields();
      if (!this.manualTable) {
        this.tableProvider.updateTableCutlery(this.tableToEvaluate, 
          this.tableToEvaluate.cutlery?this.tableToEvaluate.cutlery:null, 
          this.tableToEvaluate.artisticCutlery?this.tableToEvaluate.artisticCutlery:null, 
          this.tableToEvaluate.artisticCutleryNumber?this.tableToEvaluate.artisticCutleryNumber:null);
        if(this.tableToEvaluate.waiter) this.tableProvider.addWaiter(this.tableToEvaluate);
        if(this.tableToEvaluate.guestQuantity) this.tableProvider.updateGuestQty(this.tableToEvaluate);
      } else {
        if(this.tableToEvaluate.waiter!=null || this.tableToEvaluate.guestQuantity!=null || this.tableToEvaluate.artisticCutlery!=null || this.tableToEvaluate.cutlery!=null) 
        this.adminOrdersProvider.updateOrder(this.tableToEvaluate);
      }
      return true;
    } catch (err) {
      this.commonProvider.showErrorMsg(err);
      return false;
    }
  }

}
