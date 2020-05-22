import { Component} from '@angular/core';
import { ViewController, NavParams, Events } from 'ionic-angular';
import { ActivityLog } from "../../models/activityLog";
import { ModalPage } from '../abstracts/modal';

@Component({
  selector: 'page-modalLog',
  templateUrl: 'modalLog.html',
})
export class ModalLogPage extends ModalPage{
  public activityLog: Array<ActivityLog>;

  constructor(public viewCtrl: ViewController, public navParams: NavParams, public events:Events) {
    super(viewCtrl, events)
    this.activityLog = navParams.get('activity');
  }

  // dismiss modal
  dismiss() {
    this.viewCtrl.dismiss();
  }

}
