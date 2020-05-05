import { Component } from '@angular/core';
import { NavParams, LoadingController, Events, ViewController } from 'ionic-angular';
import { ItemProvider } from '../../providers/item/item';
import { UserProvider } from '../../providers/user/user';
import { PageTypeInterface } from '../interfaces/pageType';
import * as Enums from '../../app/enums';
import { ModalPage } from '../abstracts/modal';

/**
 * Generated class for the ItemPopOverPage page.
 *
 * See https://ionicframework.com/docs/components/#navigation for more info on
 * Ionic pages and navigation.
 */

@Component({
  selector: 'page-item-pop-over',
  templateUrl: 'item-pop-over.html',
})
export class ItemPopOverPage extends ModalPage implements PageTypeInterface {
  item: any;
  pinMenu: boolean;

  constructor(public navParams: NavParams, public viewCtrl: ViewController,
    public events: Events, public userProvider: UserProvider,
    public itemProvider: ItemProvider, public loadingCtrl: LoadingController) {
    super(viewCtrl, events)
    this.pinMenu = this.userProvider.getPinUnPin();
    this.item = this.navParams.get('item')
    this.events.subscribe("pinUnPin", value => {
      this.pinMenu = value;
    });

  }

  deleteItem() {
    let loader = this.loadingCtrl.create({
      content: 'Borrando item...',
    });
    loader.present();
    this.itemProvider.remove(this.item.id);
    loader.dismiss();
    this.viewCtrl.dismiss();
  }

  getType() {
    return Enums.PageType.PopOver
  }

}
