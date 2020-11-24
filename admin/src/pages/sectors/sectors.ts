import { Component } from '@angular/core';
import { NavController, ActionSheetController, Loading, LoadingController } from 'ionic-angular';

import { StoreProvider } from "../../providers/store/store";
import { Store } from "../../models/store";
import { Sector } from '../../models/sector';
import { SectorsDetailPage } from '../sectorsDetail/sectorsDetail';

@Component({
  selector: 'page-sectors',
  templateUrl: 'sectors.html',
})
export class SectorsPage {
  store: Store
  loading: Loading;

  constructor(
    public nav: NavController, public actionSheetCtrl: ActionSheetController,
    public storeProvider: StoreProvider, public loadingCtrl: LoadingController
  ) { }
  
  ionViewWillEnter() {
    this.store = this.storeProvider.getCurrent();    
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
            this.loading = this.loadingCtrl.create({
              content: 'Eliminando sector ...',
              duration: 2000,
            });
            this.loading.present();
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
