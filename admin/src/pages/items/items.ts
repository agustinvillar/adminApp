import { Component } from '@angular/core';
import { MenuController, Events } from 'ionic-angular';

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

  constructor(public menu: MenuController,public events:Events) {
    this.events.subscribe("pinUnPin", value => {
      this.pinMenu = value;
    });

  }

  openMenu() {
    this.menu.open();
  }
}
