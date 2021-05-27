import { Component } from '@angular/core';
import { Events, NavController, NavParams, ViewController } from 'ionic-angular';
import { tableDiscounts } from '../../app/enums';
import { CommonCodeProvider } from '../../providers/common-code/common-code';
import { ModalPage } from '../abstracts/modal';

/**
 * Generated class for the ModalOnlineDiscountsPage page.
 *
 * See https://ionicframework.com/docs/components/#navigation for more info on
 * Ionic pages and navigation.
 */

@Component({
  selector: 'page-modal-online-discounts',
  templateUrl: 'modal-online-discounts.html',
})
export class ModalOnlineDiscountsPage extends ModalPage {
  discountArray: Array<
    {
      name: string,
      type: tableDiscounts,
      number: number,
    }>;
    changes:boolean = false;

  constructor(public navCtrl: NavController, public navParams: NavParams,
    public viewCtrl: ViewController, public events: Events,
    private commonCode:CommonCodeProvider ) {
    super(viewCtrl, events)
  }

  ionViewWillLoad() {
    let prevDiscounts = this.navParams.get('discounts');
    prevDiscounts ? this.discountArray = this.commonCode.cloneArray(prevDiscounts) : this.discountArray = [];
  }

  apply() {
    this.viewCtrl.dismiss({ discountArray: this.discountArray });
  }

  setDiscounts(discounts) {
    this.changes = true;
  }

  dismiss() {
    if(this.changes){
      this.commonCode.showConfirmationSwal('Desea salir sin guardar los cambios?', ()=>{
        this.viewCtrl.dismiss();
      })
    }else{
      this.viewCtrl.dismiss();
    }
  }


}
