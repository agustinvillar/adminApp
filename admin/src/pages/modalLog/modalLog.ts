import { Component} from '@angular/core';
import { ViewController, NavParams } from 'ionic-angular';
import { ActivityLog } from "../../models/activityLog";

@Component({
  selector: 'page-modalLog',
  templateUrl: 'modalLog.html',
})
export class ModalLogPage {
  public activityLog: Array<ActivityLog>;

  constructor(public viewCtrl: ViewController, public navParams: NavParams,) {
    this.activityLog = navParams.get('activity');
  }

  // dismiss modal
  dismiss() {
    this.viewCtrl.dismiss();
  }

}
