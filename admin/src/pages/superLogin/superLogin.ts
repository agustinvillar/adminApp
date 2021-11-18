import { Component } from '@angular/core';
import { Events, IonicPage, NavController } from 'ionic-angular';
import Swal from 'sweetalert2';
import { Store } from '../../models/store';
import { LoadingProvider } from '../../providers/loading/loading';
import { ADMIN_PAGES } from '../../providers/pages';
import { StoreProvider } from '../../providers/store/store';
import { UserProvider } from '../../providers/user/user';

@IonicPage()
@Component({
  selector: 'page-superLogin',
  templateUrl: 'superLogin.html',
})
export class SuperLoginPage {
  email: any;
  password: any;
  storeList: Array<Store>;
  storeSelected: string;
  storeName: string;
  emptyRestoListText: string = 'Cargando lista de restaurantes ...';

  constructor(
    public nav: NavController,
    public events: Events,
    public userProvider: UserProvider,
    public storeProvider: StoreProvider,
    public loading: LoadingProvider
  ) {}

  async ionViewWillEnter() {
    await this.loading.dismiss();
    await this.loading.present('Cargando...');
    this.storeProvider.all().subscribe((snapshot) => {
      this.emptyRestoListText = 'No se encontraron restaurantes';
      this.storeList = snapshot.filter(item=>{ if(item.name) return item });
      this.storeList.sort(function (a, b) {
        if (a.name > b.name) {
          return 1;
        }
        if (a.name < b.name) {
          return -1;
        }
        return 0;
      });
      this.loading.dismiss();
    });

    this.events.subscribe('restostatus', (restostatus) => {
      if (restostatus == false) {
        this.userProvider.logout();
        Swal({
          type: 'info',
          title: 'Problema con Base de Datos',
          html:
            'Error al conectarse con la base de datos. Intente mas tarde.' +
            '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsAccept" type="button" role="button"" class="customSwalBtnRed">' +
            'Aceptar' +
            '</button>',
          showCancelButton: false,
          showConfirmButton: false,
        });
        let btn3 = document.getElementById('btnGiveOptionsAccept');
        btn3.addEventListener('click', (e: Event) => {
          Swal.close();
        });
      }
    });
  }

  // login and go to home page
  login() {
    this.userProvider.initProvidersSuperUser(this.storeSelected);
    for (let i = 0; i < this.storeList.length; i++) {
      if (this.storeList[i].id == this.storeSelected) {
        this.storeName = this.storeList[i].name;
        break;
      }
    }
    this.events.publish('superName', this.storeName);
    this.events.publish('superUserLogin');
  }

  register() {
    this.nav.setRoot(ADMIN_PAGES.REGISTER_PAGE);
  }
}
