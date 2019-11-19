import { Component } from '@angular/core';
import {  MenuController } from 'ionic-angular';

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

  constructor(public menu: MenuController) {
  }

  openMenu(){
    this.menu.open();
  }
}
