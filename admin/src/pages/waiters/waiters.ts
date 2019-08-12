import { RegisterPage } from './../register/register';
import { Component } from '@angular/core';
import { NavController, AlertController, Alert, LoadingController } from 'ionic-angular';
import { Store } from "../../models/store";
import { StoreProvider } from "../../providers/store/store";
import { User } from '../../models/user';
import { UserProvider } from '../../providers/user/user';


@Component({
  selector: 'page-waiters',
  templateUrl: 'waiters.html',
})
export class WaitersPage {
  resto: Store;
  waiters: Array<User>;
  searchTerm: String;

  constructor(public nav: NavController, public storeProvider: StoreProvider, public alertCtrl: AlertController,
    public loading: LoadingController, public userProvider: UserProvider) {
    this.searchTerm = "";
    this.resto = this.storeProvider.getCurrent();
    this.userProvider.getWaiters(this.resto.id).subscribe(res => {
      this.waiters = res;
    });

  }

  newWaiter() {
    this.nav.push(RegisterPage, { mozo: true });
  }

  delete(waiter:User){
    let alert = this.alertCtrl.create({
        title: 'Eliminar Mozo',
        subTitle: 'Seguro de que quiere eliminar este usuario?',
        buttons: [
          {
            text: 'Cancelar',
            handler: data => {
            }
          },
          {
            text: 'Eliminar',
            handler: data => {
                this.userProvider.delete(waiter);
            }
          }
        ]
      });
      alert.present();
  }

}
