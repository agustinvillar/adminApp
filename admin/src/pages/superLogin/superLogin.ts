import { Component } from '@angular/core';
import { NavController } from 'ionic-angular';
import { RegisterPage } from "../register/register";
import { RestoActivityPage } from "../restoActivity/restoActivity";
import { UserProvider } from "../../providers/user/user";
import { StoreProvider } from "../../providers/store/store";
import { Store } from "../../models/store";
import { Events } from 'ionic-angular';


/*
 Generated class for the LoginPage page.

 See http://ionicframework.com/docs/v2/components/#navigation for more info on
 Ionic pages and navigation.
 */
@Component({
  selector: 'page-superLogin',
  templateUrl: 'superLogin.html'
})
export class SuperLoginPage {
  email: any;
  password: any;
  storeList:  Array<Store>;
  storeSelected: string;

  constructor(public nav: NavController,public events: Events,
              public userProvider: UserProvider, public storeProvider: StoreProvider) {
                storeProvider.all().subscribe(snapshot => {
                  this.storeList = snapshot;
                });
  }

  // login and go to home page
  login() {
    console.log("store ", this.storeSelected);
    this.userProvider.initProvidersSuperUser(this.storeSelected);
    this.events.publish('superUserLogin');
    this.nav.setRoot(RestoActivityPage);
  }

  register() {
    this.nav.setRoot(RegisterPage);
  }


}
