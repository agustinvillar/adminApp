import { Component } from '@angular/core';
import { Events, IonicPage, NavParams, ViewController } from 'ionic-angular';
import { ActivityLog } from '../../models/activityLog';
import { ModalPage } from '../abstracts/modal';

@IonicPage()
@Component({
  selector: 'page-modalLog',
  templateUrl: 'modalLog.html',
})
export class ModalLogPage extends ModalPage {
  public activityLog: Array<ActivityLog>;

  constructor(
    public viewCtrl: ViewController,
    public navParams: NavParams,
    public events: Events
  ) {
    super(viewCtrl, events);
    this.activityLog = navParams.get('activity');
  }

  dismiss() {
    this.viewCtrl.dismiss();
  }
}
