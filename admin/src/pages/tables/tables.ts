import { Component } from '@angular/core';
import { NavController, ActionSheetController, MenuController, Events } from 'ionic-angular';
import { StoreProvider } from "../../providers/store/store";
import { Table } from "../../models/table";
import { Store } from "../../models/store";
import { TablesDetailPage } from "../tablesDetail/tablesDetail";
import { PopoverController } from 'ionic-angular';
import { TablepopoverPage } from '../tablepopover/tablepopover';
import { UserProvider } from '../../providers/user/user';
import { ScreenOrientation } from '@ionic-native/screen-orientation'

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
  table: Table
  tablesCount: any;
  pinMenu: boolean;
  allBadges: any;

  constructor(public nav: NavController, public actionSheetCtrl: ActionSheetController,
    public storeProvider: StoreProvider, public popoverCtrl: PopoverController,
    public menu: MenuController,
    public events: Events, public userProvider: UserProvider, private orientation: ScreenOrientation) {
      orientation.lock(orientation.ORIENTATIONS.PORTRAIT);
      this.events.subscribe('badges', (allbadges)=>{
        this.allBadges = allbadges;
      });
    this.pinMenu = this.userProvider.getPinUnPin();
    this.events.subscribe("pinUnPin", value => {
      this.pinMenu = value;
    });
    this.tables = storeProvider.getTables();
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

  // show options
  showOptions(table) {
    this.table = Object.assign({}, table);
    let actionSheet = this.actionSheetCtrl.create({
      title: 'Accion',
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

  presentPopover(myEvent, table) {
    let popover = this.popoverCtrl.create(TablepopoverPage, { tables: table });
    popover.present({
      ev: myEvent,
    })
  }

  openMenu() {
    this.menu.open();
  }
}
