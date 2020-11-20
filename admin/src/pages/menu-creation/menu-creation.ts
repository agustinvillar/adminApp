import { Component } from '@angular/core';
import { NavController, NavParams, ModalController } from 'ionic-angular';
import { StoreProvider } from '../../providers/store/store';
import { Store } from '../../models/store';
import { ModalMenuMappingPage } from '../modal-menu-mapping/modal-menu-mapping';
import { RestoMenu } from '../../models/restoMenu';
import { LoadingProvider } from '../../providers/loading/loading';

/**
 * Generated class for the MenuCreationPage page.
 *
 * See https://ionicframework.com/docs/components/#navigation for more info on
 * Ionic pages and navigation.
 */
@Component({
  selector: 'page-menu-creation',
  templateUrl: 'menu-creation.html',
})
export class MenuCreationPage {
  store: Store;
  menuArray: Array<RestoMenu>;
  selectedMenu: RestoMenu;
  isEditing: boolean;
  creatingCart:boolean = false;

  constructor(public navCtrl: NavController, public navParams: NavParams,
    public storeProvider: StoreProvider, public modalCtrl: ModalController,
    public loadingProvider:LoadingProvider) {
  }

  ionViewDidLoad() {
    this.store = this.storeProvider.getCurrent();
    // if(!this.store.restoMenu) this.store.restoMenu = [];
    this.menuArray = [];
    this.storeProvider.getRestoMenusOnce().then(res => {
      let menus: any = res;
      if (menus && menus.menu) {
        this.menuArray = menus.menu;
      }
    });
  }

  editMenu(menu) {
    this.selectedMenu = menu;
  }

  addMenu() {
    this.selectedMenu = {
      title: "",
      categories: [],
    }
    this.creatingCart = true;
  }

  createMenu(){
    this.loadingProvider.present('creando menu');
    this.menuArray.push(this.selectedMenu);
    this.storeProvider.updateRestoMenus(this.menuArray).then(res=>{
      this.creatingCart = false;
      this.loadingProvider.dismiss();
    })
  
  }

  editRules(menu){
    this.selectedMenu = menu;
  }

  goToMenuMapping(menu) {
    this.navCtrl.push(ModalMenuMappingPage, { menu: menu, menuArray: this.menuArray });
  }

}
