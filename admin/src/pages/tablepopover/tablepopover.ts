import { Component } from '@angular/core';
import { NavParams, ViewController, Events, Loading, LoadingController } from 'ionic-angular';
import { StoreProvider } from '../../providers/store/store';
import { Table } from '../../models/table';
import { UserProvider } from '../../providers/user/user';
import { PageTypeInterface } from '../interfaces/pageType';
import * as Enums from '../../app/enums';
import { ModalPage } from '../abstracts/modal';


@Component({
  selector: 'page-tablepopover',
  templateUrl: 'tablepopover.html',
})
export class TablepopoverPage extends ModalPage implements PageTypeInterface {
  tables: Array<Table>;
  table: Table;
  pinMenu: boolean;
  loading: Loading;

  constructor(public navParams: NavParams, public viewCtrl: ViewController,
    public storeProvider: StoreProvider, public events: Events, public userProvider: UserProvider,
    public loadingCtrl: LoadingController) {
    super(viewCtrl, events)
    this.pinMenu = this.userProvider.getPinUnPin();
    this.table = this.navParams.get('tables')
    this.events.subscribe("pinUnPin", value => {
      this.pinMenu = value;
    });
  }

  deleteTable() {
    this.loading = this.loadingCtrl.create({
      content: 'Eliminando mesa...',
      duration: 2000,
    });
    this.loading.present();
    this.storeProvider.removeTable(this.table).then(res => {
      this.tables = this.storeProvider.getTables();
      this.viewCtrl.dismiss();
      this.loading.dismiss();
    })
  }

  getType() {
    return Enums.PageType.PopOver
  }
}
