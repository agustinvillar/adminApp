import { Component, ViewChild } from '@angular/core';
import { IonicPage, NavController, NavParams, ViewController, Events } from 'ionic-angular';
import { ModalPage } from '../abstracts/modal';
import * as error from '../../providers/errors';
import { TableOpening } from '../../models/tableOpening';
import { TableOpeningFamily } from '../../models/tableOpeningFamily';
import { Store } from '../../models/store';
import { StoreProvider } from '../../providers/store/store';
import { CommonCodeProvider } from '../../providers/common-code/common-code';
import { UserProvider } from '../../providers/user/user';
import { User } from '../../models/user';
import { TableMovementsProvider } from '../../providers/tableMovements/tableMovements';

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
  loseFocus: boolean = false;
  tableFamily: TableOpeningFamily;
  store: Store;
  waiters: Array<User>;


  constructor(public navCtrl: NavController, public navParams: NavParams,
    public viewCtrl: ViewController, public events: Events,
    private storeProvider: StoreProvider, private commonProvider: CommonCodeProvider,
    private userProvider: UserProvider, private tableProvider: TableMovementsProvider) {
    super(viewCtrl, events)
  }

  ngAfterViewChecked() {
    if (this.tableFamily && !this.loseFocus) {
      if (this.guestInput) {
        this.guestInput.setFocus()
      }
    }
  }

  canLoseFocus() {
    this.loseFocus = true;
  }

  ionViewDidLoad() {
    this.store = this.storeProvider.getCurrent();
    this.tableFamily = this.navParams.get('tableFamily');
    this.userProvider.getWaitersOnce(this.store.id).then(res => {
      let aux: any = res;
      this.waiters = aux;
    });
  }

  validateFields() {
    this.commonProvider.validateCutlery(this.store.cutlery, this.tableFamily.cutlery, error.cutleryNumText);
    this.commonProvider.validateCutlery(this.store.artisticCutleryFlag, this.tableFamily.artisticCutleryNumber, error.artisticCutleryNumText);
    if (this.store.mandatoryGuestQty) {
      this.commonProvider.validatePositiveNumber(this.tableFamily.guestQuantity, error.pplQtyText);
    }
    if (this.store.mandatoryWaiter && !this.tableFamily.waiter && this.waiters && this.waiters.length) {
      throw error.SELECT_WAITER;
    }
    this.tableFamily.cutlery = Number(this.tableFamily.cutlery);
    this.tableFamily.artisticCutlery = this.store.artisticCutlery;
    this.tableFamily.artisticCutleryNumber = Number(this.tableFamily.artisticCutleryNumber);
  }

  dismiss() {
    this.viewCtrl.dismiss();
  }

  ionViewCanLeave() {
    try {
      this.validateFields();
      this.tableProvider.updateTableCutlery(this.tableFamily, this.tableFamily.cutlery, this.tableFamily.artisticCutlery, this.tableFamily.artisticCutleryNumber);
      this.tableProvider.addWaiter(this.tableFamily);
      this.tableProvider.updateGuestQty(this.tableFamily);
      return true;
    } catch (err) {
      this.commonProvider.showErrorMsg(err);
      return false;
    }
  }

}
