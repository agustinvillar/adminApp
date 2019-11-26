import { Component } from '@angular/core';
import { MenuController, Events } from 'ionic-angular';
import { UserProvider } from '../../providers/user/user';

/*
  Generated class for the LoginPage page.

  See http://ionicframework.com/docs/v2/components/#navigation for more info on
  Ionic pages and navigation.
*/
@Component({
  selector: 'page-items',
  templateUrl: 'items.html',
})
export class ItemsPage {
  pinMenu: boolean;

  constructor(public menu: MenuController,public events:Events, public userProvider:UserProvider) {
    this.pinMenu = this.userProvider.getPinUnPin();
    this.events.subscribe("pinUnPin", value => {
      this.pinMenu = value;
    });

  }

  openMenu() {
    this.menu.open();
  }
}
