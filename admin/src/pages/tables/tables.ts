import { Component } from '@angular/core';
import { NavController, ActionSheetController } from 'ionic-angular';
import { TableProvider } from "../../providers/table/table";
import { ItemProvider } from "../../providers/item/item";
import { StoreProvider } from "../../providers/store/store";
import { Table } from "../../models/table";
import { Store } from "../../models/store";
import { TablesDetailPage } from "../tablesDetail/tablesDetail";

/*
  Generated class for the LoginPage page.

  See http://ionicframework.com/docs/v2/components/#navigation for more info on
  Ionic pages and navigation.
*/
@Component({
  selector: 'page-tables',
  templateUrl: 'tables.html',
})
export class TablesPage {
  store: Store
  tables: Array<Table>;
  tablesCount:any;

  constructor(public nav: NavController, public actionSheetCtrl: ActionSheetController,
              public tableProvider: TableProvider, public itemProvider: ItemProvider, public storeProvider: StoreProvider) {
    this.tables = storeProvider.getTables();
    console.log('entro');

  }

  // view table detail
  viewCat(cat) {
    this.nav.push(TablesDetailPage, {table: cat});
    this.tables = this.storeProvider.getTables();
  }

  // go to add table page
  addCat() {
    this.nav.push(TablesDetailPage, {tablesCount: this.tables.length});
    this.tables = this.storeProvider.getTables();
  }

  // show options
  showOptions(table) {
    console.log('showOptions clicked ' + table.numberId);
    let actionSheet = this.actionSheetCtrl.create({
      title: 'Action',
      buttons: [
        {
          text: 'Eliminar',
          role: 'destructive',
          handler: () => {
            this.storeProvider.removeTable(table);
            this.tables = this.storeProvider.getTables();
          }
        }, {
          text: 'Cancelar',
          role: 'cancel',
          handler: () => {
            console.log('Cancel clicked');
          }
        }
      ]
    });
    actionSheet.present();
  }
}
