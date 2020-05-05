import { Component } from '@angular/core';
import { NavController, NavParams } from 'ionic-angular';
import { PageTypeInterface } from '../interfaces/pageType';
import * as Enums from '../../app/enums';
/**
 * Generated class for the ConnectionLostPage page.
 *
 * See https://ionicframework.com/docs/components/#navigation for more info on
 * Ionic pages and navigation.
 */

@Component({
  selector: 'page-connection-lost',
  templateUrl: 'connection-lost.html',
})
export class ConnectionLostPage implements PageTypeInterface {

  constructor(public navCtrl: NavController, public navParams: NavParams) {
  }
  

  getType() {
    return Enums.PageType.Page
  }


}
