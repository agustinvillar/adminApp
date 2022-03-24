import { Component } from '@angular/core';
import { ActionSheetController, IonicPage, NavController } from 'ionic-angular';
import Swal from 'sweetalert2';
import * as Enums from '../../app/enums';
import { PrintSettings, Store } from "../../models/store";
import { Sector } from '../../models/sector';
import { CommonCodeProvider } from '../../providers/common-code/common-code';
import { LoadingProvider } from '../../providers/loading/loading';
import { ADMIN_PAGES } from '../../providers/pages';
import { StoreProvider } from '../../providers/store/store';
import { PrintProvider } from '../../providers/print/print';

@IonicPage()
@Component({
  selector: 'page-sectors',
  templateUrl: 'sectors.html',
})
export class SectorsPage {
  store: Store;
  sectors: Sector[] = [];
  settings: PrintSettings;
  public disablePrintSystem: boolean = false;
  constructor(
    public nav: NavController,
    public actionSheetCtrl: ActionSheetController,
    public storeProvider: StoreProvider,
    public loadingProvider: LoadingProvider,
    public commonCodeProvider: CommonCodeProvider,
    public printProvider: PrintProvider
  ) { }
  ionViewWillEnter(): void {
    this.getSectors();
  }
  getSectors(): void {
    this.store = this.storeProvider.getCurrent();
    if (!this.store.disablePrintSystem) {
      this.store.disablePrintSystem = false;
    }
    this.disablePrintSystem = this.store.disablePrintSystem;
    if (!this.store.sectors) return;
    this.sectors = this.store.sectors.sort((a, b) => {
      if (a.name > b.name) return 1;
      if (a.name < b.name) return -1;
      return 0;
    });
    this.initPrintSettings();
  }
  initPrintSettings(): void {
    this.settings = !this.store.printSettings ? {} : this.commonCodeProvider.cloneObject(this.store.printSettings);
    if (!this.settings.unifiedTicketSectorId) this.settings.unifiedTicketSectorId = "";
  }
  view(sector: Sector): void {
    this.nav.push(ADMIN_PAGES.SECTORS_DETAIL_PAGE, {
      sector: sector
    });
  }
  add(): void {
    this.nav.push(ADMIN_PAGES.SECTORS_DETAIL_PAGE);
  }
  async submit(): Promise<void> {
    await this.loadingProvider.present('Actualizando ajustes ...');
    try {
      await this.storeProvider.updateStorePrintSettings(this.store, this.settings);
      Swal({
        title: 'Ajustes de impresión actualizados!',
        type: 'success'
      });
    } catch (e) {
      Swal({
        title: '¡Error! Vuelva a intentarlo',
        type: 'error'
      });
    }
    this.loadingProvider.dismiss();
  }
  showOptions(sector: Sector): void {
    let actionSheet = this.actionSheetCtrl.create({
      title: 'Acción',
      buttons: [{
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
            Swal({
              title: '¡Sector eliminado!',
              type: 'success'
            });
          } catch (e) {
            Swal({
              title: '¡Error! Vuelva a intentarlo',
              type: 'error'
            });
          }
          this.loadingProvider.dismiss();
        },
      },
      {
        text: 'Cancelar',
        role: 'cancel',
        handler: () => { },
      },
      ],
    });
    actionSheet.present();
  }
  /**
   * Change print status
   * @returns 
   */
  changePrint = async () => {
    await this.storeProvider.setPrintSystem(this.store.id, this.disablePrintSystem);
    this.printProvider.init();
    this.printProvider.checkPrinting();
  }
}