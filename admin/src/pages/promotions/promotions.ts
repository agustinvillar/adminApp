import { Component } from '@angular/core';
import { IonicPage, NavController, NavParams, ActionSheetController, MenuController, Events } from 'ionic-angular';
import { PromotionsProvider } from '../../providers/promotions/promotions';
import { StoreProvider } from '../../providers/store/store';
import { PromotionsdetailPage } from '../promotionsdetail/promotionsdetail';
import { Store } from '../../models/store';
import { Promotions } from '../../models/promotions';
import moment from 'moment';
import { UserProvider } from '../../providers/user/user';


/**
 * Generated class for the PromotionsPage page.
 *
 * See https://ionicframework.com/docs/components/#navigation for more info on
 * Ionic pages and navigation.
 */

@Component({
  selector: 'page-promotions',
  templateUrl: 'promotions.html',
})
export class PromotionsPage {
  store: Store;
  promotions: Array<Promotions>;
  pinMenu: boolean;

  constructor(public navCtrl: NavController, public navParams: NavParams, public promotionsProvider: PromotionsProvider,
    public storeProvider: StoreProvider, public nav: NavController, public actionSheetCtrl: ActionSheetController,
    public menu: MenuController,public events:Events, public userProvider:UserProvider) {
      this.pinMenu = this.userProvider.getPinUnPin();
    this.events.subscribe("pinUnPin", value => {
      this.pinMenu = value;
    });
    this.promotions = storeProvider.getPromotions();
    if (this.promotions != null && this.promotions != undefined) {
      for (let i = 0; i < this.promotions.length; i++) {
        if (moment(moment.now()).isAfter(this.promotions[i].dateTo)) {
          storeProvider.removePromotion(this.promotions[i]);
        }
      }
    }
  }

  viewProm(promotion) {
    this.nav.push(PromotionsdetailPage, { promotion: promotion });
    this.promotions = this.storeProvider.getPromotions();
  }
  addProm() {
    this.nav.push(PromotionsdetailPage, { promotions: this.promotions });
    this.promotions = this.storeProvider.getPromotions();

  }
  showOptions(promotion) {
    let actionSheet = this.actionSheetCtrl.create({
      title: 'Accion',
      buttons: [
        {
          text: 'Eliminar',
          role: 'destructive',
          handler: () => {
            this.storeProvider.removePromotion(promotion);
            this.promotions = this.storeProvider.getPromotions();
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
  chooseFile() {
    console.log("sube foto1");
    document.getElementById('item-thumb').click();
  }

  openMenu() {
    this.menu.open();
  }
}
