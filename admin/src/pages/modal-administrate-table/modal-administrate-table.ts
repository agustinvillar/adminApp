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
  @ViewChild('inputGuesQty') guestInput;
  pplQtyText = error.pplQtyText;
  cutleryNumText = error.cutleryNumText;
  artisticCutleryNumText = error.artisticCutleryNumText;

  prevCutleryNum: any = 0;
  cutleryNum: any = 0;
  prevArtisticCutleryNum: any = 0;
  artisticCutleryNum: any = 0;
  prevGuestQty: any = 0;
  guestQty: any = 0;
  manualTable: boolean;
  createNewManual: boolean;
  leaveWithoutSaving: boolean;
  loseFocus: boolean = false;
  tableToEvaluate: any;
  store: Store;
  waiters: Array<User>;
  selectedWaiter: User;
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
    private adminOrdersProvider: AdminOrdersProvider, public loadingProvider: LoadingProvider) {
    super(viewCtrl, events)
  }

  ngAfterViewChecked() {
    if (this.tableToEvaluate && !this.loseFocus) {
      if (this.guestInput) {
        this.guestInput.setFocus();
        this.loseFocus = true;
      }
    }
  }

  setDiscounts(discounts) {
    this.loadingProvider.present('guardando descuentos...');
    this.tableToEvaluate.discounts = discounts;
    this.adminOrdersProvider.updateDiscounts(this.tableToEvaluate).then(res => {
      this.loadingProvider.dismiss();
    }).catch(err => {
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
    this.createNewManual = this.navParams.get('createNew');
    if (!this.createNewManual) {
      if (this.tableToEvaluate.cutlery) this.cutleryNum = this.prevCutleryNum = this.commonProvider.cloneObject(this.tableToEvaluate.cutlery);
      if (this.tableToEvaluate.guestQuantity) this.guestQty = this.prevGuestQty = this.commonProvider.cloneObject(this.tableToEvaluate.guestQuantity);
      if (this.tableToEvaluate.artisticCutleryNumber) this.artisticCutleryNum = this.prevArtisticCutleryNum = this.commonProvider.cloneObject(this.tableToEvaluate.artisticCutleryNumber);
      // if (this.manualTable) this.discountArray = this.tableToEvaluate.discounts ? this.tableToEvaluate.discounts : [];
    }
    if(this.manualTable){
      if(this.tableToEvaluate.servicePerson) this.selectedWaiter = this.tableToEvaluate.servicePerson;
    }else{
      if(this.tableToEvaluate.waiter) this.selectedWaiter = this.tableToEvaluate.waiter;
    }
    this.userProvider.getWaitersOnce(this.store.id).then(res => {
      let aux: any = res;
      this.waiters = aux;
    });
  }

  validateFields() {
    if (this.store.mandatoryGuestQty) {
      this.commonProvider.validatePositiveNumber(this.guestQty, error.pplQtyText);
      this.tableToEvaluate.guestQuantity = Number(this.guestQty);
    }
    if (this.store.mandatoryWaiter && !this.selectedWaiter && this.waiters && this.waiters.length) {
      throw error.SELECT_WAITER;
    }
    if (!this.manualTable) {
      this.commonProvider.validateCutlery(this.store.mandatoryCutlery, this.cutleryNum, error.cutleryNumText);
      this.commonProvider.validateCutlery(this.store.mandatoryArtisticCutlery, this.artisticCutleryNum, error.artisticCutleryNumText);
      if (this.cutleryNum) this.tableToEvaluate.cutlery = Number(this.cutleryNum);
      if (this.store.artisticCutlery) this.tableToEvaluate.artisticCutlery = this.store.artisticCutlery;
      if (this.artisticCutleryNum) this.tableToEvaluate.artisticCutleryNumber = Number(this.artisticCutleryNum);
    }
  }

  dismiss() {
    if (this.createNewManual) {
      this.leaveWithoutSaving = false;
      this.commonProvider.showConfirmationSwal(error.WARNING_LEAVE_TABLE_CREATION, () => {
        this.leaveWithoutSaving = true;
        this.viewCtrl.dismiss();
      })
    } else {
      this.leaveWithoutSaving = true;
      this.viewCtrl.dismiss();
    }
  }

  confirm() {
    this.viewCtrl.dismiss();
  }

  async ionViewCanLeave() {
    if (this.leaveWithoutSaving) return true;
    try {
      this.loadingProvider.present('guardando...');
      this.validateFields();
      if (!this.manualTable) {
        await this.tableProvider.updateTableCutlery(this.tableToEvaluate,
          this.tableToEvaluate.cutlery ? this.tableToEvaluate.cutlery : null,
          this.tableToEvaluate.artisticCutlery ? this.tableToEvaluate.artisticCutlery : null,
          this.tableToEvaluate.artisticCutleryNumber ? this.tableToEvaluate.artisticCutleryNumber : null, 0);
        if (this.selectedWaiter) await this.tableProvider.addWaiter(this.tableToEvaluate, this.selectedWaiter);
        if (this.tableToEvaluate.guestQuantity) await this.tableProvider.updateGuestQty(this.tableToEvaluate)
        this.loadingProvider.dismiss();
      } else {
        if (this.selectedWaiter!= null || this.tableToEvaluate.guestQuantity != null || this.tableToEvaluate.artisticCutlery != null || this.tableToEvaluate.cutlery != null)
        if (this.selectedWaiter) this.tableToEvaluate.servicePerson = this.selectedWaiter;
          if (this.createNewManual) {
            this.loadingProvider.present('abriendo mesa');
            await this.adminOrdersProvider.createOrCloseTableOrder(this.tableToEvaluate.tableNumberId, true, this.tableToEvaluate);
            this.loadingProvider.dismiss();
          } else {
            await this.adminOrdersProvider.updateOrder(this.tableToEvaluate);
            this.loadingProvider.dismiss();
          }
      }
      return true;
    } catch (err) {
      this.commonProvider.showErrorMsg(err);
      this.loadingProvider.dismiss();
      return false;
    }
  }

  substractArtisticQuantity() {
    if (isNaN(this.artisticCutleryNum) || this.artisticCutleryNum < 0) this.artisticCutleryNum = 0;
    this.artisticCutleryNum = Number(this.artisticCutleryNum);
    if (this.artisticCutleryNum > 0) this.artisticCutleryNum--;
  }

  addArtisticQuantity() {
    if (isNaN(this.artisticCutleryNum) || this.artisticCutleryNum < 0) this.artisticCutleryNum = 0;
    this.artisticCutleryNum = Number(this.artisticCutleryNum);
    this.artisticCutleryNum++;
  }

  substractGuestQuantity() {
    if (isNaN(this.guestQty) || this.guestQty < 0) this.guestQty = 0;
    this.guestQty = Number(this.guestQty);
    this.guestQty--;
  }

  addGuestQuantity() {
    if (isNaN(this.guestQty) || this.guestQty < 0) this.guestQty = 0;
    this.guestQty = Number(this.guestQty);
    this.guestQty++;
  }

  substractCutleryQuantity() {
    if (isNaN(this.cutleryNum) || this.cutleryNum < 0) this.cutleryNum = 0;
    this.cutleryNum = Number(this.cutleryNum);
    this.cutleryNum--;
  }

  addCutleryQuantity() {
    if (isNaN(this.cutleryNum) || this.cutleryNum < 0) this.cutleryNum = 0;
    this.cutleryNum = Number(this.cutleryNum);
    this.cutleryNum++;
  }

  guestIonChange() {
    if (isNaN(this.guestQty) || this.guestQty < 0) this.guestQty = this.prevGuestQty;
    else if (this.guestQty && this.guestQty != "") this.prevGuestQty = this.guestQty;
  }

  cutleryIonChange() {
    if (isNaN(this.cutleryNum) || this.cutleryNum < 0) this.cutleryNum = this.prevCutleryNum;
    else if (this.cutleryNum && this.cutleryNum != "") this.prevCutleryNum = this.cutleryNum;
  }

  artisticIonChange() {

    if (isNaN(this.artisticCutleryNum) || this.artisticCutleryNum < 0) this.artisticCutleryNum = this.prevArtisticCutleryNum;
    else if (this.artisticCutleryNum && this.artisticCutleryNum != "") this.prevArtisticCutleryNum = this.artisticCutleryNum;
  }

}