import { Component } from "@angular/core";
import { Events, IonicPage } from "ionic-angular";
import Swal from 'sweetalert2';
import { AdminModulesIds } from "../../app/enums";
import { Store } from "../../models/store";
import { CommonCodeProvider } from "../../providers/common-code/common-code";
import { StoreProvider } from "../../providers/store/store";


@IonicPage()
@Component({
  selector: 'page-setting',
  templateUrl: 'setting.html',
})
export class SettingPage {
  canLeave: Boolean = true;
  isOnline: boolean;
  isAdminSfwr: boolean;
  store: Store;

  constructor(private events: Events, private commonProvider: CommonCodeProvider,
    private storeProvider: StoreProvider) {
    this.store = this.storeProvider.getCurrent();
    this.isOnline = this.commonProvider.hasAdminModule(this.store, AdminModulesIds.ONLINE);
    this.isAdminSfwr = this.commonProvider.hasAdminModule(this.store, AdminModulesIds.GESTION);
  }

  save() {
    this.events.publish('savingSettings');
  }

  async ionViewCanLeave(): Promise<boolean> {
    return new Promise<boolean>((resolve) => {
      let leave = true;
      if (this.isOnline) {
        this.events.subscribe('canLeaveOnline', async (canLeaveOnline) => {
          if (canLeaveOnline) {
            this.events.subscribe('canLeaveAdmin', async (canLeaveAdmin) => {
              leave = await this.handleLeave(leave, canLeaveAdmin, 'canLeaveAdmin');
              resolve(leave);
            })
            this.events.publish('canLeaveAdminQuestion');
          } else {
            leave = await this.handleLeave(leave, canLeaveOnline, 'canLeaveOnline');
            resolve(leave);
          }
        });
        this.events.publish('canLeaveOnlineQuestion');
      } else {
        this.events.subscribe('canLeaveAdmin', async (canLeaveAdmin) => {
          leave = await this.handleLeave(leave, canLeaveAdmin, 'canLeaveAdmin');
          resolve(leave);
        })
        this.events.publish('canLeaveAdminQuestion');
      }
    });
  }

  async handleLeave(leave, canLeave, event) {
    if (!canLeave) leave = await this.pageLeaveSwal();
    this.events.unsubscribe('canLeaveOnline');
    return leave;
  }

  pageLeaveSwal(): Promise<boolean> {
    return new Promise((resolve) => {
      Swal({
        title: 'Atención',
        html:
          'Usted ha realizado cambios en los ajustes del restaurante, ¿está seguro de que desea salir de esta página? Dichos cambios no se guardarán.' +
          '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsAccept" type="button" role="button"" class="customSwalBtnGreen">' +
          'Aceptar' +
          '</button>' +
          '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsCancel" type="button" role="button"" class="customSwalBtnRed">' +
          'Cancelar' +
          '</button>',
        showConfirmButton: false,
        allowOutsideClick: false,
        allowEnterKey: false,
        allowEscapeKey: false,
      });
      let btn = document.getElementById('btnGiveOptionsAccept');
      btn.addEventListener('click', () => {
        Swal.close();
        resolve(true);
      });
      let btn2 = document.getElementById('btnGiveOptionsCancel');
      btn2.addEventListener('click', () => {
        Swal.close();
        resolve(false);
      });
    });
  }

}
