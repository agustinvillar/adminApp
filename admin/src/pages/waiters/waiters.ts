import { RegisterPage } from './../register/register';
import { Component } from '@angular/core';
import { NavController, MenuController, Events } from 'ionic-angular';
import { Store } from "../../models/store";
import { StoreProvider } from "../../providers/store/store";
import { User } from '../../models/user';
import { UserProvider } from '../../providers/user/user';
import Swal from 'sweetalert2';
import { ScreenOrientation } from '@ionic-native/screen-orientation'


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
  userTypeList: string;
  allBadges: any;
  pinMenu: boolean;

  constructor(public nav: NavController, public storeProvider: StoreProvider,
    public userProvider: UserProvider, public menu: MenuController, public events: Events,
    private orientation: ScreenOrientation) {
      orientation.lock(orientation.ORIENTATIONS.PORTRAIT);
      this.events.subscribe('badges', (allbadges)=>{
        this.allBadges = allbadges;
      });
    this.pinMenu = this.userProvider.getPinUnPin();
    this.events.subscribe("pinUnPin", value => {
      this.pinMenu = value;
    });

    this.searchTerm = "";

    this.userTypeList = "Mozo";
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

  newUser() {
    this.nav.push(RegisterPage, { userType: true });
  }

  edit(user) {
    this.nav.push(RegisterPage, { edit: user });
  }

  delete(waiter: User) {
    Swal({
      type: 'info',
      title: 'Eliminar Mozo',
      html: '¿Seguro de que quiere eliminar este usuario?' +
        '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsAccept" type="button" role="button"" class="customSwalBtnRed">' + 'Eliminar' + '</button>' +
        '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsCancel" type="button" role="button"" class="customSwalBtnGreen">' + 'Cancelar' + '</button>',
      showCancelButton: false,
      showConfirmButton: false,
    });
    let btn = document.getElementById("btnGiveOptionsAccept");
    btn.addEventListener("click", (e: Event) => {
      this.userProvider.delete(waiter);
      Swal.close();
    });
    let btn2 = document.getElementById("btnGiveOptionsCancel");
    btn2.addEventListener("click", (e: Event) => {
      Swal.close();
    })
  }

  openMenu() {
    this.menu.open();
  }
}
