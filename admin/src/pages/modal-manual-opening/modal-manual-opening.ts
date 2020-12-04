import { Component, ViewChild, ElementRef } from '@angular/core';
import { IonicPage, NavController, NavParams, ViewController, Events } from 'ionic-angular';
import { ModalPage } from '../abstracts/modal';
import { TableOpening } from '../../models/tableOpening';
import { TableOpeningFamily } from '../../models/tableOpeningFamily';
import { Store } from '../../models/store';
import { StoreProvider } from '../../providers/store/store';
import { GeneralProvider } from '../../providers/API/general/general';
import moment from 'moment';
import { CommonCodeProvider } from '../../providers/common-code/common-code';
import { TableMovementsProvider } from '../../providers/tableMovements/tableMovements';
import { LoadingProvider } from '../../providers/loading/loading';
import { User } from '../../models/user';
import { UserProvider } from '../../providers/user/user';
import { Bookings } from '../../models/bookings';
import { Table } from '../../models/table';
import * as error from '../../providers/errors';

/**
 * Generated class for the ModalManualOpeningPage page.
 *
 * See https://ionicframework.com/docs/components/#navigation for more info on
 * Ionic pages and navigation.
 */
@Component({
  selector: 'page-modal-manual-opening',
  templateUrl: 'modal-manual-opening.html',
})
export class ModalManualOpeningPage extends ModalPage {
  @ViewChild('inputQty') ionInput;

  chooseTableText = error.chooseTableText;
  pplQtyText = error.pplQtyText;
  cutleryNumText = error.cutleryNumText;
  artisticCutleryNumText = error.artisticCutleryNumText;

  loseFocus = false;
  user:User;
  tableNumberId: number;
  tableNumberToShow: number;
  store: Store;
  freeTables:Array<Table>;
  chosenTable:Table;
  booking:Bookings;
  openingTime: string;
  tableOpening: TableOpening = {
    id: Date.now().toString(),
    userId:null,
  };
  tableFamily: TableOpeningFamily = {
    waiter: null,
    guestQuantity: 0,
    cutlery: 0,
    artisticCutleryNumber: 0,
    tableNumberId: null,
    tableNumberToShow: null,
  };
  waiters: Array<User>

  constructor(public navCtrl: NavController, public navParams: NavParams,
    public viewCtrl: ViewController, public events: Events,private loadingProvider:LoadingProvider,
    private storeProvider: StoreProvider, private generalProvider: GeneralProvider,
    private commonProvider: CommonCodeProvider, private tableProvider:TableMovementsProvider,
    private userProvider:UserProvider) {
    super(viewCtrl, events)
  }

  ngAfterViewChecked() {
    if(!this.loseFocus && this.ionInput) this.ionInput.setFocus()
  }

  canLoseFocus(){
    this.loseFocus = true;
  }

  ionViewDidLoad() {
    this.store = this.storeProvider.getCurrent();
    this.userProvider.getWaitersOnce(this.store.id).then(res => {
      let aux: any = res;
      this.waiters = aux;
    });
    this.freeTables = this.storeProvider.getFreeTables();
    this.user = this.userProvider.getCurrentUser();
    this.tableOpening.storeId = this.store.id;
    this.tableOpening.storeName = this.store.id;
    this.tableOpening.userName = this.user.name;
    this.tableOpening.closed = false;
    this.tableOpening.orders = [];
    this.tableOpening.totalToPay = 0;
    this.tableOpening.userEmail = "";
    this.booking = this.navParams.get('booking');
    let time = this.generalProvider.getCalculatedTime();
    this.openingTime = time.format('DD-MM-YYYY HH:mm');
    this.tableOpening.openedAt = moment(time, moment.ISO_8601).format("YYYY-MM-DD HH:mm"),
      this.tableOpening.tableNumber= this.tableFamily.tableNumberId = this.tableNumberId = this.navParams.get('tableNumberId');
    this.tableOpening.tableNumberToShow = this.tableFamily.tableNumberToShow = this.tableNumberToShow = this.navParams.get('tableNumberToShow');

  }

  save() {
    try {
      this.validateFields();
      this.loadingProvider.present('Abriendo mesa...');
      this.tableProvider.registerTableOpeningAndFamily(this.tableOpening,this.tableFamily,this.booking).then(res=>{
        this.dismiss();
        this.loadingProvider.dismiss();
      })
    } catch (err) {
      this.commonProvider.showErrorMsg(err);
    }
  }

  validateFields() {
    if(this.booking){
      if(!this.chosenTable) throw error.ERROR_CHOOSE_TABLE_NUMBER;
      this.tableOpening.tableNumber= this.tableFamily.tableNumberId = this.tableNumberId = this.chosenTable.numberId;
      this.tableOpening.tableNumberToShow = this.tableFamily.tableNumberToShow = this.tableNumberToShow = this.chosenTable.numberToShow;
      this.tableFamily.bookingId = this.booking.id;
    }
    if (this.store.mandatoryWaiter && !this.tableFamily.waiter && this.waiters && this.waiters.length) {
      throw error.SELECT_WAITER;
    }
    this.commonProvider.validatePositiveNumber(this.tableFamily.guestQuantity, this.pplQtyText);
    this.commonProvider.validateCutlery(this.store.cutlery, this.tableFamily.cutlery, this.cutleryNumText);
    this.commonProvider.validateCutlery(this.store.artisticCutleryFlag, this.tableFamily.artisticCutleryNumber, this.artisticCutleryNumText);
    this.tableFamily.cutlery = Number(this.tableFamily.cutlery);
    this.tableFamily.artisticCutleryNumber = Number(this.tableFamily.artisticCutleryNumber);
    this.tableOpening.artisticCutlery = this.store.artisticCutlery;
  }



  dismiss() {
    this.viewCtrl.dismiss();
  }

}
