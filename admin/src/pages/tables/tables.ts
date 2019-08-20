import { SettingProvider } from './../../providers/setting/setting';
import { Component, ViewChild } from '@angular/core';
import { NavController, ActionSheetController, AlertController } from 'ionic-angular';
import { StoreProvider } from "../../providers/store/store";
import { Table } from "../../models/table";
import { Store } from "../../models/store";
import { TablesDetailPage } from "../tablesDetail/tablesDetail";
import { mercadoPago } from '../../app/app.module';
import { ContextMenuComponent } from 'ngx-contextmenu';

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
  tablesCount: any;


  public items = [
    { name: 'John', otherProperty: 'Foo' },
    { name: 'Joe', otherProperty: 'Bar' }
  ];
  @ViewChild(ContextMenuComponent) public basicMenu: ContextMenuComponent;



  constructor(public nav: NavController, public actionSheetCtrl: ActionSheetController,
    public storeProvider: StoreProvider, public settingProvider: SettingProvider, private alertController: AlertController) {
    this.tables = storeProvider.getTables();
    this.settingProvider.checkBillingPermission(mercadoPago.store_id);
  }

  showMessage(message: any) {
    console.log(message);
  }

  // view table detail
  viewCat(cat) {
    this.nav.push(TablesDetailPage, { table: cat });
    this.tables = this.storeProvider.getTables();
  }

  // go to add table page
  addCat() {
    this.nav.push(TablesDetailPage, { tables: this.tables });
    this.tables = this.storeProvider.getTables();
  }

  delete(tableNro) {
    const alert = this.alertController.create({
      message: '¿Desea eliminar la mesa N° ' + tableNro + '?',
      buttons: [
        {
          text: 'Cancelar',
          role: 'cancel',
          cssClass: 'secondary',
        }, {
          text: 'Borrar',
          handler: () => {
            let table = this.tables.filter(t => t.numberId == tableNro)[0];
            console.log(table);
            this.storeProvider.removeTable(table).then(() => {
              this.tables = this.storeProvider.getTables();
            });
          }
        }
      ]
    });
    alert.present();
  }
}
