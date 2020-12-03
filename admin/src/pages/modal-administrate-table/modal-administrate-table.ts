import { Component } from '@angular/core';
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
export class ModalAdministrateTablePage extends ModalPage{

  pplQtyText = error.pplQtyText;
  cutleryNumText = error.cutleryNumText;
  artisticCutleryNumText = error.artisticCutleryNumText;
  
  tableFamily:TableOpeningFamily;
  store:Store;
  waiters:Array<User>;


  constructor(public navCtrl: NavController, public navParams: NavParams,
    public viewCtrl: ViewController, public events: Events,
    private storeProvider:StoreProvider, private commonProvider:CommonCodeProvider,
    private userProvider:UserProvider) {
    super(viewCtrl, events)
  }

  ionViewDidLoad() {
    this.store = this.storeProvider.getCurrent();
    debugger;
    this.tableFamily = this.navParams.get('tableFamily');
    this.userProvider.getWaitersOnce(this.store.id).then(res => {
      let aux: any = res;
      this.waiters = aux;
    });
  }

  validateFields() {
    try{
      this.commonProvider.validateCutlery(this.store.cutlery, this.tableFamily.cutlery, error.cutleryNumText);
      this.commonProvider.validateCutlery(this.store.artisticCutleryFlag, this.tableFamily.artisticCutleryNumber, error.artisticCutleryNumText);
      if(this.store.mandatoryGuestQty){
        this.commonProvider.validatePositiveNumber(this.tableFamily.guestQuantity, error.pplQtyText);
      }
      if(this.store.mandatoryWaiter && !this.tableFamily.waiter && this.waiters && this.waiters.length){
        throw error.SELECT_WAITER;
      }
      this.tableFamily.cutlery = Number(this.tableFamily.cutlery);
      this.tableFamily.artisticCutleryNumber = Number(this.tableFamily.artisticCutleryNumber);
    }catch(err){
      this.commonProvider.showErrorMsg(err);
    }
  }


  dismiss() {
    this.viewCtrl.dismiss();
  }



}
