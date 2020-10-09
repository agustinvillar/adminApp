import { Component } from '@angular/core';
import { NavController, ActionSheetController, Events, Loading, LoadingController } from 'ionic-angular';
import { StoreProvider } from "../../providers/store/store";
import { Table } from "../../models/table";
import { Store } from "../../models/store";
import { TablesDetailPage } from "../tablesDetail/tablesDetail";
import { PopoverController } from 'ionic-angular';
import { TablepopoverPage } from '../tablepopover/tablepopover';
import { UserProvider } from '../../providers/user/user';
import { Subscription } from 'rxjs';

@Component({
  selector: 'page-tables',
  templateUrl: 'tables.html',
})
export class TablesPage {
  store: Store
  tables: Array<Table>;
  table: Table
  tablesCount: any;
  subjectSubscription: Subscription;
  loading: Loading;

  constructor(
    public nav: NavController, public actionSheetCtrl: ActionSheetController,
    public storeProvider: StoreProvider, public popoverCtrl: PopoverController,
    public loadingCtrl: LoadingController, public events: Events, public userProvider: UserProvider
  ) {
    this.store = storeProvider.getCurrent();
  }

  ionViewDidLeave() {
    this.subjectSubscription.unsubscribe();
  }
  ionViewWillEnter() {
    this.subjectSubscription = this.storeProvider.tableSubject.subscribe(res => {
      this.tables = res;
      this.tables.sort((n1, n2) => n1.numberToShow - n2.numberToShow);
    });
  }

  // view table detail
  viewTable(cat) {
    this.nav.push(TablesDetailPage, { table: cat });
    this.tables = this.storeProvider.getTables();
  }

  // go to add table page
  addTable() {
    this.nav.push(TablesDetailPage, { tables: this.tables });
    this.tables = this.storeProvider.getTables();
  }

  // show options
  showOptions(table) {
    this.table = Object.assign({}, table);
    let actionSheet = this.actionSheetCtrl.create({
      title: 'Acción',
      buttons: [
        {
          text: 'Eliminar',
          role: 'destructive',
          handler: () => {
            this.loading = this.loadingCtrl.create({
              content: 'Eliminando mesa ...',
              duration: 2000,
            });
            this.loading.present();
            this.storeProvider.removeTable(table).then(res => {
              this.loading.dismiss();
            })
            this.tables = this.storeProvider.getTables();
          }
        }, {
          text: 'Cancelar',
          role: 'cancel',
          handler: () => {
          }
        }
      ]
    });
    actionSheet.present();
  }

  presentPopover(myEvent, table) {
    let popover = this.popoverCtrl.create(TablepopoverPage, { tables: table });
    popover.present({
      ev: myEvent,
    })
  }
}
