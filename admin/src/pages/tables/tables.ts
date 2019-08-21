import { SettingProvider } from './../../providers/setting/setting';
import { Component, ViewChild } from '@angular/core';
import { NavController, ActionSheetController, AlertController } from 'ionic-angular';
import { StoreProvider } from "../../providers/store/store";
import { Table } from "../../models/table";
import { Store } from "../../models/store";
import { TablesDetailPage } from "../tablesDetail/tablesDetail";
import { mercadoPago } from '../../app/app.module';
import { ContextMenuComponent } from 'ngx-contextmenu';
import { MatDialog } from '@angular/material';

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
  tablesAdd: any[];
  @ViewChild(ContextMenuComponent) public basicMenu: ContextMenuComponent;

  constructor(public nav: NavController, public actionSheetCtrl: ActionSheetController,
    public storeProvider: StoreProvider, public settingProvider: SettingProvider,
    private alertController: AlertController, private dialog: MatDialog) {
    this.tables = storeProvider.getTables();
    this.settingProvider.checkBillingPermission(mercadoPago.store_id);
    this.init();
  }

  init() {
    this.tablesAdd = [];
  }

  showMessage(message: any) {
    console.log(message);
  }

  // view table detail
  viewCat(cat) {
    this.nav.push(TablesDetailPage, { table: cat }).then(() => {
      this.tables = this.storeProvider.getTables();
    });
  }

  // go to add table page
  addCat() {
    this.nav.push(TablesDetailPage, { tables: this.tables }).then(() => {
      this.tables = this.storeProvider.getTables();
    });
  }

  delete(tableNro) {

    let table = this.tables.find(t => t.numberId == tableNro);

    if (table && table.isBusy) {
      const alert = this.alertController.create({
        title: 'No se puede borrar la mesa',
        subTitle: 'Atención',
        message: 'La mesa no se puede borrar porque está ocupada.',
        buttons: [{ text: 'OK' }]
      });
      return alert.present();
    }

    let areInMiddle = this.tables[this.tables.length - 1].numberId != tableNro;
    let title = '¿Desea eliminar la mesa N° ' + tableNro + '?';
    let sub = 'Confirmar';
    let msg;
    let canErase = true;
    let tablesOrdered = this.tables.sort((one, two) => one.numberId - two.numberId);
    let tablePosition = tablesOrdered.indexOf(tablesOrdered.find(t => t.numberId == tableNro));

    for (let i = tablePosition; i < tablesOrdered.length; i++) {
      const table = tablesOrdered[i];
      if (table.isBusy) {
        canErase = true;
        break;
      }
    }

    if (!canErase) {
      const alert = this.alertController.create({
        title: 'No se puede borrar la mesa',
        subTitle: 'Atencion',
        message: 'La mesa no se puede borrar porque tiene mesas delante ocupadas.',
        buttons: [{ text: 'OK' }]
      });
      return alert.present();
    }

    if (areInMiddle) {
      msg = "Se borrarán todas las mesas que están delante de ésta.";
      sub = 'ATENCIÓN';
    }

    const alert = this.alertController.create({
      title: title,
      subTitle: sub,
      message: msg,
      buttons: [
        {
          text: 'Cancelar',
          role: 'cancel',
          cssClass: 'secondary',
        }, {
          text: 'Borrar',
          handler: () => {
            if (areInMiddle) {
              for (let i = tablePosition; i < tablesOrdered.length; i++) {
                const table = tablesOrdered[i];
                this.storeProvider.removeTable(table);
              }
              this.tables = this.storeProvider.getTables();
            } else {
              this.storeProvider.removeTable(table).then(() => {
                this.tables = this.storeProvider.getTables();
              });
            }
          }
        }
      ]
    });
    alert.present();
  }
  addTable() {
    this.tablesAdd.push({ quantity: "", capacity: "" });
  }
  removeTable(pos) {
    this.tablesAdd.splice(pos, 1);
  }

  addTables() {
    const alert = this.alertController.create({
      title: 'Agregar mesas?',
      message: 'Desea agregar ' + this.tablesAdd.reduce((sum, current) => Number(sum) + Number(current.quantity), 0) + ' mesas?',
      buttons: [{
        text: 'OK', handler: () => {
          for (let i = 0; i < this.tablesAdd.length; i++) {
            let lastTableNumber = this.tables.length > 0 ? Math.max(...this.tables.map(t => t.numberId)) : 0;
            const table = this.tablesAdd[i];
            for (let j = 1; j <= table.quantity; j++) {
              let tableToAdd: Table = { capacity: table.capacity, numberId: lastTableNumber + j, storeId: this.storeProvider.getCurrent().id, isBusy: false };
              console.log(tableToAdd);
              this.storeProvider.addTable(tableToAdd);
            }
            this.tables = this.storeProvider.getTables();
          }
          console.log(this.storeProvider.getCurrent().id);
          console.log('Se agregan las mesas masivamente');
        }
      }]
    });
    return alert.present();
  }
}
