import { Component } from '@angular/core';
import { IonicPage, NavController, NavParams, ViewController } from 'ionic-angular';
import { MenooMessages } from '../../models/menooMessages';
import { CommonCodeProvider } from '../../providers/common-code/common-code';
import moment from 'moment';

/**
 * Generated class for the ModalmessagesPage page.
 *
 * See https://ionicframework.com/docs/components/#navigation for more info on
 * Ionic pages and navigation.
 */

@Component({
  selector: 'page-modalmessages',
  templateUrl: 'modalmessages.html',
})
export class ModalmessagesPage {

  storeMessages: Array<MenooMessages>;
  sortedMessages: any;
  storeId: string;

  constructor(public navCtrl: NavController, public navParams: NavParams, private commonProvider: CommonCodeProvider,
    private viewCtrl: ViewController) {

    this.storeId = navParams.get('storeId');
    this.commonProvider.getMessagesByStore(this.storeId).then((messages: any)=>{
      this.storeMessages = messages;
      this.storeMessages.sort((a,b)=> moment(b.sendTime, 'YYYY/MM/DD HH:mm').diff(moment(a.sendTime, 'YYYY/MM/DD HH:mm')));
    });
  }

  dismiss(){
    this.viewCtrl.dismiss();
  }

}
