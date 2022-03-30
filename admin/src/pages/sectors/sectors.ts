import { Component } from '@angular/core';
import { ActionSheetController, IonicPage, NavController } from 'ionic-angular';
import Swal from 'sweetalert2';
import * as Enums from '../../app/enums';
import { Sector } from '../../models/sector';
import { PrintSettings, Store } from "../../models/store";
import { CommonCodeProvider } from '../../providers/common-code/common-code';
import { LoadingProvider } from '../../providers/loading/loading';
import { BUTTON_CANCEL, BUTTON_REMOVE, ERROR, QUESTION_REMOVE_SECTOR, REMOVING_SECTOR, SECTOR_DELETED, TEXT_UPDATE_PRINT, TITLE_ALERT, UPDATING_SETTINGS } from '../../providers/message';
import { ADMIN_PAGES } from '../../providers/pages';
import { PrintProvider } from '../../providers/print/print';
import { StoreProvider } from '../../providers/store/store';
import { UserProvider } from '../../providers/user/user';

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
  public isSuper: boolean = false;
  constructor(
    public nav: NavController,
    public actionSheetCtrl: ActionSheetController,
    public storeProvider: StoreProvider,
    public loadingProvider: LoadingProvider,
    public commonCodeProvider: CommonCodeProvider,
    public printProvider: PrintProvider,
    public userProvider: UserProvider
  ) { }
  ionViewWillEnter(): void {
    this.getSectors();
    this.userProvider.authenticated.subscribe((user) => {
      this.isSuper = user.isSuperUser;
  });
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
    await this.loadingProvider.present(UPDATING_SETTINGS);
    try {
      await this.storeProvider.updateStorePrintSettings(this.store, this.settings);
      Swal({
        title: TEXT_UPDATE_PRINT,
        type: 'success'
      });
    } catch (e) {
      Swal({
        title: ERROR,
        type: 'error'
      });
    }
    this.loadingProvider.dismiss();
  }
  showOptions(sector: Sector): void {
    let actionSheet = this.actionSheetCtrl.create({
      title: TITLE_ALERT,
      buttons: [{
        text: BUTTON_REMOVE,
        role: 'destructive',
        handler: async () => {
          try {
            const confirm = await Swal({
              text: QUESTION_REMOVE_SECTOR,
              type: 'question',
              showCancelButton: true,
              cancelButtonText: BUTTON_CANCEL,
              confirmButtonText: BUTTON_REMOVE,
            });
            if (!confirm.value) return;
            this.loadingProvider.present(REMOVING_SECTOR);
            await this.storeProvider.updateStoreSectors(
              this.store,
              sector,
              Enums.Actions.DELETE
            );
            this.getSectors();
            Swal({
              title: SECTOR_DELETED,
              type: 'success'
            });
          } catch (e) {
            Swal({
              title: ERROR,
              type: 'error'
            });
          }
          this.loadingProvider.dismiss();
        },
      },
      {
        text: BUTTON_CANCEL,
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