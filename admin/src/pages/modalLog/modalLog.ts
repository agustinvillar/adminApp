import { Component } from '@angular/core';
import { ViewController, NavParams, Events } from 'ionic-angular';
import { ActivityLog } from "../../models/activityLog";
import { ModalPage } from '../abstracts/modal';
import { PageTypeInterface } from '../interfaces/pageType';
import * as Enums from '../../app/enums';

@Component({
  selector: 'page-modalLog',
  templateUrl: 'modalLog.html',
})
export class ModalLogPage extends ModalPage implements PageTypeInterface {
  public activityLog: Array<ActivityLog>;

  constructor(public viewCtrl: ViewController, public navParams: NavParams, public events: Events) {
    super(viewCtrl, events)
    this.activityLog = navParams.get('activity');
  }

  // dismiss modal
  dismiss() {
    this.viewCtrl.dismiss();
  }

  getType() {
    return Enums.PageType.Modal
  }

}
