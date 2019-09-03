import { Component, ViewChild } from '@angular/core';
import { ViewController, NavParams, NavController} from 'ionic-angular';
import { ActivityLog } from "../../models/activityLog";



/*
 Generated class for the LoginPage page.

 See http://ionicframework.com/docs/v2/components/#navigation for more info on
 Ionic pages and navigation.
 */
@Component({
  selector: 'page-modalLog',
  templateUrl: 'modalLog.html',
})
export class ModalLogPage {
  public activityLog: Array<ActivityLog>;

  constructor(public nav: NavController, public viewCtrl: ViewController, public navParams: NavParams,) {
    this.activityLog = navParams.get('activity');
  }

  // dismiss modal
  dismiss() {
    this.viewCtrl.dismiss();
  }

}
