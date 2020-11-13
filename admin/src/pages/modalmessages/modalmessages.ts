import { Component } from '@angular/core';
import { NavController, NavParams, ViewController } from 'ionic-angular';
import { MenooMessages } from '../../models/menooMessages';
import moment from 'moment';
import { MessagesProvider } from '../../providers/messages/messages';

@Component({
  selector: 'page-modalmessages',
  templateUrl: 'modalmessages.html',
})
export class ModalmessagesPage {
  storeMessages: Array<MenooMessages>;
  sortedMessages: any;

  constructor(
    public navCtrl: NavController, public navParams: NavParams, private viewCtrl: ViewController, 
    public messagesProvider: MessagesProvider
  ) {
    this.messagesProvider.getStoreAllMessages().then((messages: any)=>{
      this.storeMessages = messages;
      this.storeMessages.sort((a,b)=> moment(b.sendTime, 'YYYY/MM/DD HH:mm').diff(moment(a.sendTime, 'YYYY/MM/DD HH:mm')));
    });
  }

  dismiss(){
    this.viewCtrl.dismiss();
  }

}
