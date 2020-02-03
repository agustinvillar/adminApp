import { Component } from '@angular/core';
import { NavParams, ViewController, Events } from 'ionic-angular';
import { StoreProvider } from '../../providers/store/store';
import { Table } from '../../models/table';
import { UserProvider } from '../../providers/user/user';


@Component({
  selector: 'page-tablepopover',
  templateUrl: 'tablepopover.html',
})
export class TablepopoverPage {
  tables: Array<Table>;
  table: Table;
  pinMenu: boolean;

  constructor(public navParams: NavParams, public viewCtrl: ViewController,
    public storeProvider: StoreProvider, public events: Events, public userProvider:UserProvider) {
      this.pinMenu = this.userProvider.getPinUnPin();
    this.table = this.navParams.get('tables')
    this.events.subscribe("pinUnPin", value => {
      this.pinMenu = value;
    });

  }

  deleteTable() {
    this.storeProvider.removeTable(this.table);
    this.tables = this.storeProvider.getTables();
    this.viewCtrl.dismiss();
  }
}
