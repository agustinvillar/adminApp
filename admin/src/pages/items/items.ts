import { Component } from '@angular/core';
import { MenuController, Events } from 'ionic-angular';
import { UserProvider } from '../../providers/user/user';
import { PageTypeInterface } from '../interfaces/pageType';
import * as Enums from '../../app/enums';

 
@Component({
  selector: 'page-items',
  templateUrl: 'items.html',
})
export class ItemsPage implements PageTypeInterface{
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

  getType() {
    return Enums.PageType.Page
  }

}
