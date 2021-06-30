import { Component } from '@angular/core';
import {
  IonicPage,
  ModalController,
  NavController,
  NavParams,
} from 'ionic-angular';
import Swal from 'sweetalert2';
import { PreLoadedMenu } from '../../models/PreLoadedMenu';
import { RestoMenu } from '../../models/restoMenu';
import { Store } from '../../models/store';
import { CommonCodeProvider } from '../../providers/common-code/common-code';
import { LoadingProvider } from '../../providers/loading/loading';
import { StoreProvider } from '../../providers/store/store';
import { ModalMenuMappingPage } from '../modal-menu-mapping/modal-menu-mapping';

@IonicPage()
@Component({
  selector: 'page-menu-creation',
  templateUrl: 'menu-creation.html',
})
export class MenuCreationPage {
  store: Store;
  menuArray: Array<PreLoadedMenu>;
  selectedMenu: PreLoadedMenu;
  isEditing: boolean;
  creatingCart: boolean = false;
  currentRestoMenu: RestoMenu = { storeId: '' };
  dayPicked: { day: number };
  Globalref: any;
  TOref: any;
  TAref: any;
  menuChanged: boolean = false;

  constructor(
    public navCtrl: NavController,
    public navParams: NavParams,
    public storeProvider: StoreProvider,
    public modalCtrl: ModalController,
    public loadingProvider: LoadingProvider,
    public commonProvider: CommonCodeProvider
  ) {}

  ionViewDidLoad() {
    this.store = this.storeProvider.getCurrent();
    this.currentRestoMenu.storeId = this.store.id;
    // if(!this.store.PreLoadedMenu) this.store.PreLoadedMenu = [];
    this.menuArray = [];
    this.storeProvider.getPreLoadedMenusOnce().then((res) => {
      let menus: any = res;
      if (menus && menus.menu) {
        this.menuArray = menus.menu;
      }
    });
    this.storeProvider.getRestoMenusOnce().then((res) => {
      if (res) {
        let aux: any = res;
        this.currentRestoMenu = aux;
      }
      this.menuChecks();
      if (!this.currentRestoMenu.restoMenuType) {
        this.currentRestoMenu.restoMenuType = this.createNewRestoByType();
      }
      if (!this.store.isTakeAway || !this.store.isResto) {
        this.currentRestoMenu.restoMenuType.differentMenuByCase = false;
      }
    });
  }

  menuChecks() {
    if (this.currentRestoMenu.restoMenuType) {
      if (this.currentRestoMenu.restoMenuType.differentMenuByCase) {
        if (this.currentRestoMenu.restoMenuType.menuTakeAwayRef)
          this.crossCheckIfTAMenuStillExists();
        if (this.currentRestoMenu.restoMenuType.menuTableOpeningRef)
          this.crossCheckIfTOMenuStillExists();
      } else {
        if (this.currentRestoMenu.restoMenuType.menuGlobalRef)
          this.crossCheckIfGlobalMenuStillExists();
      }
    }
    if (this.menuChanged) {
      this.loadingProvider.present('corroborando configuración...');
      this.storeProvider.updateRestoMenu(this.currentRestoMenu).then((res) => {
        this.loadingProvider.dismiss();
      });
      this.menuChanged = false;
    }
  }

  crossCheckIfGlobalMenuStillExists() {
    let exists = this.menuArray.find((m) => {
      return m.id == this.currentRestoMenu.restoMenuType.menuGlobalRef.id;
    });
    if (exists) {
      this.currentRestoMenu.restoMenuType.menuGlobalRef = exists;
    } else {
      this.menuChanged = true;
      this.currentRestoMenu.restoMenuType = this.createNewRestoByType();
    }
  }

  crossCheckIfTAMenuStillExists() {
    let exists = this.menuArray.find((m) => {
      return m.id == this.currentRestoMenu.restoMenuType.menuTakeAwayRef.id;
    });
    if (exists) {
      this.currentRestoMenu.restoMenuType.menuTakeAwayRef = exists;
    } else {
      this.menuChanged = true;
      this.currentRestoMenu.restoMenuType = this.createNewRestoByType();
    }
  }
  crossCheckIfTOMenuStillExists() {
    let exists = this.menuArray.find((m) => {
      return m.id == this.currentRestoMenu.restoMenuType.menuTableOpeningRef.id;
    });
    if (exists) {
      this.currentRestoMenu.restoMenuType.menuTableOpeningRef = exists;
    } else {
      this.menuChanged = true;
      this.currentRestoMenu.restoMenuType = this.createNewRestoByType();
    }
  }

  editMenu(menu) {
    this.selectedMenu = menu;
  }

  addMenu() {
    this.selectedMenu = {
      id: Date.now(),
      title: '',
      categories: [],
    };
    this.creatingCart = true;
  }

  save() {
    try {
      this.validateRestoMenu();
      this.loadingProvider.present('guardando configuración...');
      this.storeProvider.updateRestoMenu(this.currentRestoMenu).then((res) => {
        this.loadingProvider.dismiss();
      });
    } catch (err) {
      this.commonProvider.showErrorMsg(err);
    }
  }

  createMenu() {
    if (this.checkIfMenuExists(this.selectedMenu)) {
      this.commonProvider.showErrorMsg('El título ya exite');
    } else if (this.selectedMenu.title == '') {
      this.commonProvider.showErrorMsg('Ingrese un nombre para el menú');
    } else {
      this.loadingProvider.present('creando menú ...');
      this.menuArray.push(this.selectedMenu);
      this.storeProvider.updatePreLoadedMenus(this.menuArray).then((res) => {
        this.creatingCart = false;
        this.loadingProvider.dismiss();
      });
    }
  }

  copy(menu) {
    let menuCopy = this.commonProvider.cloneObject(menu);
    menuCopy.title += '_copia';
    menuCopy = this.whileExists(menuCopy);
    menuCopy.id = Date.now();
    this.menuArray.push(menuCopy);
    this.loadingProvider.present('copiando menú ...');
    this.storeProvider.updatePreLoadedMenus(this.menuArray).then((res) => {
      this.loadingProvider.dismiss();
    });
  }

  whileExists(menuCopy) {
    let exists = this.checkIfMenuExists(menuCopy);

    while (exists) {
      menuCopy.title += '_copia';
      exists = this.checkIfMenuExists(menuCopy);
    }
    return menuCopy;
  }

  delete(menu) {
    this.menuArray = this.menuArray.filter((m) => {
      return menu.id != m.id;
    });
    this.loadingProvider.present('borrando menú ...');
    this.storeProvider.updatePreLoadedMenus(this.menuArray).then((res) => {
      this.loadingProvider.dismiss();
      this.menuChecks();
    });
  }

  editName(menu) {
    let html =
      '<div style="margin-top:1%; font-size: 2rem!important;"><label>Cambiar nombre: <label><input id="swal-menu-name-input" style="margin-left:2%;"></div>';
    Swal({
      title: 'Nuevo nombre',
      html: html,
      showCancelButton: true,
      cancelButtonText: 'CANCELAR',
      confirmButtonText: 'GUARDAR',
    }).then((res) => {
      if (res.value) {
        let inputVal = (<HTMLInputElement>(
          document.getElementById('swal-menu-name-input')
        )).value;
        if (this.checkIfMenuExists({ title: inputVal })) {
          this.commonProvider.showErrorMsg('El título ya exite');
        } else {
          menu.title = inputVal;
          this.loadingProvider.present('editando menú');
          this.storeProvider
            .updatePreLoadedMenus(this.menuArray)
            .then((res) => {
              this.loadingProvider.dismiss();
              this.menuChecks();
            });
        }
      }
    });
    (<HTMLInputElement>document.getElementById('swal-menu-name-input')).value =
      menu.title.toString();
  }

  goToMenuMapping(menu) {
    this.navCtrl.push(ModalMenuMappingPage, {
      menu: menu,
      menuArray: this.menuArray,
    });
  }

  checkIfMenuExists(menu) {
    return this.menuArray.find((m) => {
      return m.title == menu.title;
    });
  }

  validateRestoMenu() {
    if (this.currentRestoMenu.restoMenuType.differentMenuByCase) {
      this.currentRestoMenu.restoMenuType.menuGlobalRef = null;
      if (!this.currentRestoMenu.restoMenuType.menuTakeAwayRef)
        throw 'Seleccione una carta para Take Away';
      if (!this.currentRestoMenu.restoMenuType.menuTableOpeningRef)
        throw 'Seleccione una carta para Take Away';
    } else {
      this.currentRestoMenu.restoMenuType.menuTakeAwayRef = null;
      this.currentRestoMenu.restoMenuType.menuTableOpeningRef = null;
      if (!this.currentRestoMenu.restoMenuType.menuGlobalRef)
        throw 'Seleccione una carta';
    }
  }

  createNewRestoByType() {
    return {
      day: this.dayPicked ? this.dayPicked.day : null,
      differentMenuByCase: false,
    };
  }
}
