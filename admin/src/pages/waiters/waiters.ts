import { RegisterPage } from './../register/register';
import { Component } from '@angular/core';
import { NavController, AlertController, Alert, LoadingController } from 'ionic-angular';
import { Store } from "../../models/store";
import { StoreProvider } from "../../providers/store/store";
import { User } from '../../models/user';
import { UserProvider } from '../../providers/user/user';
import { SettingProvider } from '../../providers/setting/setting';


@Component({
  selector: 'page-waiters',
  templateUrl: 'waiters.html',
})
export class WaitersPage {
  resto: Store;
  waiters: Array<User>;
  casheers: Array<User>;
  admins: Array<User>;
  searchTerm: String;
  userTypes:string[];
  selectedUserType:string;
  userTypeList:string;

  constructor(public nav: NavController, public storeProvider: StoreProvider, public alertCtrl: AlertController,
    public loading: LoadingController, public userProvider: UserProvider, public settingsProvider:SettingProvider) {
    this.searchTerm = "";
    this.settingsProvider.getUserTypes().take(1).subscribe(res => {
      this.userTypes = res.types;
    });
    this.userTypeList = "Mozo";
    this.selectedUserType = "Mozo";
    this.resto = this.storeProvider.getCurrent();
    this.userProvider.getWaiters(this.resto.id).subscribe(res => {
      this.waiters = res;
    });
    this.userProvider.getAdmin(this.resto.id).subscribe(res => {
      this.admins = res;
    });
    this.userProvider.getCajero(this.resto.id).subscribe(res => {
      this.casheers = res;
    });

  }

  newUser(type) {
    debugger;
    this.nav.push(RegisterPage, { userType: type });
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
