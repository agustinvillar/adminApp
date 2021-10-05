import { Component } from '@angular/core';
import {
  Events,
  IonicPage,
  Loading,
  LoadingController,
  NavParams,
  ViewController,
} from 'ionic-angular';
import { Table } from '../../models/table';
import { StoreProvider } from '../../providers/store/store';
import { UserProvider } from '../../providers/user/user';

@IonicPage()
@Component({
  selector: 'page-tablepopover',
  templateUrl: 'tablepopover.html',
})
export class TablepopoverPage {
  tables: Array<Table>;
  table: Table;
  loading: Loading;

  constructor(
    public navParams: NavParams,
    public viewCtrl: ViewController,
    public storeProvider: StoreProvider,
    public events: Events,
    public userProvider: UserProvider,
    public loadingCtrl: LoadingController
  ) {
    this.table = this.navParams.get('tables');
  }

  async deleteTable() {
    this.loading = this.loadingCtrl.create({
      content: 'Eliminando mesa ...',
      duration: 2000,
    });
    this.loading.present();
    this.storeProvider.removeTable(this.table).then((res) => {
      this.tables = this.storeProvider.getTables();
      this.viewCtrl.dismiss();
      this.loading.dismiss();
    });
  }
}
