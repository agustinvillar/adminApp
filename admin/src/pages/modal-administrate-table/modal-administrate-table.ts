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
import { GeneralProvider } from '../../providers/API/general/general';
import { GiftedProduct } from '../../models/giftedProduct';
import { GrantedGift } from '../../models/grantedGift';
import { IonicSelectableComponent } from 'ionic-selectable/src/app/components/ionic-selectable/ionic-selectable.module';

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
  giftNumText = error.giftNumText;

  prevCutleryNum: any = 0;
  cutleryNum: any = 0;
  giftNum: any = 0;
  prevArtisticCutleryNum: any = 0;
  artisticCutleryNum: any = 0;
  prevGuestQty: any = 0;
  prevGiftNum: any = 0;
  guestQty: any = 0;
  manualTable: boolean;
  createNewManual: boolean;
  leaveWithoutSaving: boolean;
  loseFocus: boolean = false;
  tableToEvaluate: any;
  store: Store;
  waiters: Array<User>;
  selectedWaiter: any;
  discountArray: Array<
    {
      name: string,
      type: DiscountType,
      number: number,
    }>;
  giftUsed: GiftedProduct;
  hasGifts: boolean;
  grantedGift: GrantedGift;
  emptWaiterListText ='No hay mozos '


  constructor(public navCtrl: NavController, public navParams: NavParams,
    public viewCtrl: ViewController, public events: Events,
    private storeProvider: StoreProvider, private commonProvider: CommonCodeProvider,
    private userProvider: UserProvider, private tableProvider: TableMovementsProvider,
    private adminOrdersProvider: AdminOrdersProvider, public loadingProvider: LoadingProvider,
    private generalProvider: GeneralProvider) {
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

  checkActiveGiftedProducts() {
    let now = this.generalProvider.getCalculatedTime().format('YYYY-MM-DD');
    if (this.store && this.store.giftedProducts && this.store.giftedProducts.length > 0) {
      for (let gift of this.store.giftedProducts) {
        if (gift.active && gift.validUntil >= now) return gift;
      }
    }
    return null;
  }

  canLoseFocus() {
    this.loseFocus = true;
  }

  async ionViewWillLoad(){
    this.store = this.storeProvider.getCurrent();
    this.tableToEvaluate = this.navParams.get('tableFamily');
    this.manualTable = this.navParams.get('manual');
    this.createNewManual = this.navParams.get('createNew');
    this.waiters = await this.userProvider.getWaitersOnce(this.store.id);
  }

  async ionViewDidLoad() {
    if (!this.createNewManual) {
      if (this.tableToEvaluate.cutlery) this.cutleryNum = this.prevCutleryNum = this.commonProvider.cloneObject(this.tableToEvaluate.cutlery);
      if (this.tableToEvaluate.guestQuantity) this.guestQty = this.prevGuestQty = this.commonProvider.cloneObject(this.tableToEvaluate.guestQuantity);
      if (this.tableToEvaluate.artisticCutleryNumber) this.artisticCutleryNum = this.prevArtisticCutleryNum = this.commonProvider.cloneObject(this.tableToEvaluate.artisticCutleryNumber);
    } else {
      let waiter = this.navParams.get('selectedWaiter')
      if (waiter) this.selectedWaiter = waiter;
    }
    if (this.manualTable) {
      if (this.tableToEvaluate.servicePerson) this.selectedWaiter = this.tableToEvaluate.servicePerson;
    } else {
      if (this.tableToEvaluate.waiter) this.selectedWaiter = this.tableToEvaluate.waiter;
      this.giftUsed = this.checkActiveGiftedProducts();
      this.hasGifts = this.giftUsed != null;
      if (this.hasGifts) {
        this.giftNum = this.tableToEvaluate.giftsQty;
        this.grantedGift = await this.storeProvider.getGrantedGift(this.tableToEvaluate.id);
      }
    }
  }

  ngAfterViewInit(){
    if (this.waiters) {
      for (let waiter of this.waiters) {
        if (waiter.id == this.selectedWaiter.id) {
            this.selectedWaiter = waiter;
          return;
        }
      }
    }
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
      this.commonProvider.validateCutlery(false, this.giftNum, error.giftNumText);
      if (this.giftNum > this.guestQty) throw error.ERROR_GRANTED_GIFT_INVALID_QTY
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
      this.leaveWithoutSaving = this.manualTable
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
          this.tableToEvaluate.artisticCutleryNumber ? this.tableToEvaluate.artisticCutleryNumber : null,
          this.giftNum ? this.giftNum : null);
        if (this.selectedWaiter) await this.tableProvider.addWaiter(this.tableToEvaluate, this.selectedWaiter);
        if (this.tableToEvaluate.guestQuantity) await this.tableProvider.updateGuestQty(this.tableToEvaluate)
        if (this.hasGifts && this.giftNum) {
          if (this.grantedGift) {
            this.storeProvider.updateGrantedGift(this.grantedGift.id, this.giftNum)
          } else {
            this.grantedGift = {
              storeId: this.store.id,
              giftId: this.giftUsed.id,
              date: this.generalProvider.getCalculatedTime().format('YYYY-MM-DD'),
              amount: this.giftNum,
              tableFamilyId: this.tableToEvaluate.id,
            }
            this.storeProvider.addGrantedGift(this.grantedGift);
          }
        }
        this.loadingProvider.dismiss();
      } else {
        if (this.selectedWaiter != null || this.tableToEvaluate.guestQuantity != null || this.tableToEvaluate.artisticCutlery != null || this.tableToEvaluate.cutlery != null)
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
    if (this.guestQty > 0) this.guestQty--;
  }

  addGuestQuantity() {
    if (isNaN(this.guestQty) || this.guestQty < 0) this.guestQty = 0;
    this.guestQty = Number(this.guestQty);
    this.guestQty++;
  }

  substractCutleryQuantity() {
    if (isNaN(this.cutleryNum) || this.cutleryNum < 0) this.cutleryNum = 0;
    this.cutleryNum = Number(this.cutleryNum);
    if (this.cutleryNum > 0) this.cutleryNum--;
  }

  addCutleryQuantity() {
    if (isNaN(this.cutleryNum) || this.cutleryNum < 0) this.cutleryNum = 0;
    this.cutleryNum = Number(this.cutleryNum);
    this.cutleryNum++;
  }

  substractGiftQuantity() {
    if (isNaN(this.giftNum) || this.giftNum < 0) this.giftNum = 0;
    this.giftNum = Number(this.giftNum);
    if (this.giftNum > 0) this.giftNum--;
  }

  addGiftQuantity() {
    if (isNaN(this.giftNum) || this.giftNum < 0) this.giftNum = 0;
    this.giftNum = Number(this.giftNum);
    this.giftNum++;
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

  giftIonChange() {
    if (isNaN(this.giftNum) || this.giftNum < 0) this.giftNum = this.prevGiftNum;
    else if (this.giftNum && this.giftNum != "") this.prevGiftNum = this.giftNum;
  }

  waiterChange(event: {
    component: IonicSelectableComponent,
    value: any
  }) { }

}