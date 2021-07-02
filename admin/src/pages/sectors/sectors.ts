import { Component } from '@angular/core';
import { ActionSheetController, IonicPage, NavController } from 'ionic-angular';
import Swal from 'sweetalert2';
import * as Enums from '../../app/enums';
import { Sector } from '../../models/sector';
import { Store } from '../../models/store';
import { LoadingProvider } from '../../providers/loading/loading';
import { ADMIN_PAGES } from '../../providers/pages';
import { StoreProvider } from '../../providers/store/store';

@IonicPage()
@Component({
  selector: 'page-sectors',
  templateUrl: 'sectors.html',
})
export class SectorsPage {
  store: Store;
  sectors: Sector[] = [];

  constructor(
    public nav: NavController,
    public actionSheetCtrl: ActionSheetController,
    public storeProvider: StoreProvider,
    public loadingProvider: LoadingProvider
  ) {}

  ionViewWillEnter(): void {
    this.getSectors();
  }

  getSectors(): void {
    this.store = this.storeProvider.getCurrent();
    if (!this.store.sectors) return;

    this.sectors = this.store.sectors.sort((a, b) => {
      if (a.name > b.name) return 1;
      if (a.name < b.name) return -1;
      return 0;
    });
  }

  view(sector: Sector): void {
    this.nav.push(ADMIN_PAGES.SECTORS_DETAIL_PAGE, { sector: sector });
  }

  add(): void {
    this.nav.push(ADMIN_PAGES.SECTORS_DETAIL_PAGE);
  }

  showOptions(sector: Sector): void {
    let actionSheet = this.actionSheetCtrl.create({
      title: 'Acción',
      buttons: [
        {
          text: 'Eliminar',
          role: 'destructive',
          handler: async () => {
            try {
              const confirm = await Swal({
                text: '¿Seguro que desea eliminar el sector?',
                type: 'question',
                showCancelButton: true,
                cancelButtonText: 'Cancelar',
                confirmButtonText: 'Eliminar',
              });
              if (!confirm.value) return;

              this.loadingProvider.present('Eliminando sector ...');
              await this.storeProvider.updateStoreSectors(
                this.store,
                sector,
                Enums.Actions.DELETE
              );
              this.getSectors();
              Swal({ title: '¡Sector eliminado!', type: 'success' });
            } catch (e) {
              Swal({ title: '¡Error! Vuelva a intentarlo', type: 'error' });
            }
            this.loadingProvider.dismiss();
          },
        },
        {
          text: 'Cancelar',
          role: 'cancel',
          handler: () => {},
        },
      ],
    });
    actionSheet.present();
  }
}
