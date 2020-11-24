import { Component } from '@angular/core';
import { NavController, ActionSheetController } from 'ionic-angular';

import { Store } from "../../models/store";
import { Sector } from '../../models/sector';
import { SectorsDetailPage } from '../sectorsDetail/sectorsDetail';
import { LoadingProvider } from '../../providers/loading/loading';
import { StoreProvider } from "../../providers/store/store";

@Component({
  selector: 'page-sectors',
  templateUrl: 'sectors.html',
})
export class SectorsPage {
  store: Store;
  sectors: Sector[] = [];

  constructor(
    public nav: NavController, public actionSheetCtrl: ActionSheetController,
    public storeProvider: StoreProvider, public loadingProvider: LoadingProvider
  ) { }
  
  ionViewWillEnter() {
    this.store = this.storeProvider.getCurrent();
    if (!this.store.sectors) return;

    this.sectors = this.store.sectors.sort((a,b) => {
      if (a.name > b.name) return 1;
      if (a.name < b.name) return -1;
      return 0;
    });
  }

  view(sector: Sector) {
    this.nav.push(SectorsDetailPage, { sector: sector });
  }

  add() {
    this.nav.push(SectorsDetailPage);
  }

  showOptions(sector: Sector) {
    // this.table = Object.assign({}, table);
    let actionSheet = this.actionSheetCtrl.create({
      title: 'Acción',
      buttons: [
        {
          text: 'Eliminar',
          role: 'destructive',
          handler: () => {
            this.loadingProvider.present('Eliminando sector ...');
            // this.storeProvider.removeTable(table).then(res => {
            //   this.loading.dismiss();
            // })
            // this.tables = this.storeProvider.getTables();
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
}
