import { Component } from '@angular/core';
import {
  IonicPage,
  NavController,
  NavParams,
  ViewController,
} from 'ionic-angular';
import moment from 'moment';
import { MenooMessages } from '../../models/menooMessages';
import { MessagesProvider } from '../../providers/messages/messages';

@IonicPage()
@Component({
  selector: 'page-modalmessages',
  templateUrl: 'modalmessages.html',
})
export class ModalmessagesPage {
  storeMessages: Array<MenooMessages>;
  sortedMessages: any;

  constructor(
    public navCtrl: NavController,
    public navParams: NavParams,
    private viewCtrl: ViewController,
    public messagesProvider: MessagesProvider
  ) {
    this.messagesProvider.getStoreAllMessages().then((messages: any) => {
      this.storeMessages = messages;
      this.storeMessages.sort((a, b) =>
        moment(b.sendTime, 'YYYY/MM/DD HH:mm').diff(
          moment(a.sendTime, 'YYYY/MM/DD HH:mm')
        )
      );
    });
  }

  dismiss() {
    this.viewCtrl.dismiss();
  }
}
