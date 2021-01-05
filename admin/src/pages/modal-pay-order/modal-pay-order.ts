import { Component, NgModule, ViewChild, Input } from '@angular/core';
import { FileUploader, FileLikeObject } from 'ng2-file-upload';
import { StoreProvider } from '../../providers/store/store';
import { Store } from '../../models/store';
import Swal from 'sweetalert2';
import { PopoverController, ViewController, Events } from 'ionic-angular';
import firebase from 'firebase';
import { LogProvider } from '../../providers/log/log';
import { UserProvider } from '../../providers/user/user';
import moment from 'moment';
import { GeneralProvider } from '../../providers/API/general/general';
import { CommonCodeProvider } from '../../providers/common-code/common-code';
import { AdminOrder } from '../../models/adminOrder';
import { ModalPage } from '../abstracts/modal';
@Component({
  selector: 'modal-pay-order',
  templateUrl: 'modal-pay-order.html'
})
export class ModalPayOrderPage extends ModalPage {
  @Input('order') order: AdminOrder;


  constructor(
    private storeProvider: StoreProvider, public events: Events,
    public viewCtrl: ViewController, public userProvider: UserProvider,
    private generalProvider: GeneralProvider, public commonCodeProvider: CommonCodeProvider
  ) {
    super(viewCtrl, events)

  }

  dismiss() {
    this.viewCtrl.dismiss();
  }
}
