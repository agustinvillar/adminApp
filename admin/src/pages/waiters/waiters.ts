import { Component } from '@angular/core';
import {
  Events,
  IonicPage,
  ModalController,
  NavController,
  NavParams,
} from 'ionic-angular';
import Swal from 'sweetalert2';
import * as Enums from '../../app/enums';
import { Store } from '../../models/store';
import { User } from '../../models/user';
import { LoadingProvider } from '../../providers/loading/loading';
import { ADMIN_PAGES } from '../../providers/pages';
import { StoreProvider } from '../../providers/store/store';
import { UserProvider } from '../../providers/user/user';

@IonicPage()
@Component({
  selector: 'page-waiters',
  templateUrl: 'waiters.html',
})
export class WaitersPage {
  resto: Store;
  searchTerm: String;
  users: Array<User>;
  filteredUsers: Array<User>;
  userTypeList: string;
  restoType: any;
  userSubscription;

  constructor(
    public nav: NavController,
    public storeProvider: StoreProvider,
    public navParams: NavParams,
    public userProvider: UserProvider,
    public events: Events,
    private modalCtrl: ModalController,
    private loadingProvider: LoadingProvider
  ) {
    this.restoType = this.userProvider.getTypeOfRestaurant();
    this.searchTerm = '';
    if (this.restoType == Enums.typeOfRestaurant.onlyTa) {
      this.userTypeList = Enums.userType.cahseer;
    } else {
      this.userTypeList = Enums.userType.waiter;
    }
    this.resto = this.storeProvider.getCurrent();
    this.userSubscription = this.userProvider
      .getAllUsers(this.resto.id)
      .subscribe(async (users) => {
        this.users = await users;
        this.filteredUsers = this.users.filter((us) => {
          return us.userType == this.userTypeList;
        });
      });
  }

  segmentChanged() {
    console.log(this.users);
    if (this.userTypeList == Enums.userType.waiter) {
      this.filteredUsers = this.users.filter((us) => {
        return us.userType == Enums.userType.waiter;
      });
    } else if (this.userTypeList == Enums.userType.cahseer) {
      this.filteredUsers = this.users.filter((us) => {
        return us.userType == Enums.userType.cahseer;
      });
    } else {
      this.filteredUsers = this.users.filter((us) => {
        return us.userType == Enums.userType.admin;
      });
    }
  }

  newUser() {
    this.nav.push(ADMIN_PAGES.REGISTER_PAGE, {
      userType: true,
      restoType: this.restoType,
    });
  }

  edit(user) {
    this.nav.push(ADMIN_PAGES.REGISTER_PAGE, {
      edit: user,
      restoType: this.restoType,
    });
  }

  delete(waiter: User) {
    Swal({
      type: 'info',
      title: 'Eliminar usuario',
      html:
        '¿Seguro de que quiere eliminar éste usuario?' +
        '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsAccept" type="button" role="button"" class="customSwalBtnRed">' +
        'Eliminar' +
        '</button>' +
        '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsCancel" type="button" role="button"" class="customSwalBtnGreen">' +
        'Cancelar' +
        '</button>',
      showCancelButton: false,
      showConfirmButton: false,
    });
    let btn = document.getElementById('btnGiveOptionsAccept');
    btn.addEventListener('click', async (e: Event) => {
      Swal.close();
      this.loadingProvider.present('eliminando...');
      // if (waiter.userType == Enums.userType.waiter && waiter.assignedTables && waiter.assignedTables.length) {
      //   let store = this.storeProvider.getCurrent();
      //   for (let t of store.tables) {
      //     if (t.assignedWaiter && t.assignedWaiter.id == waiter.id) t.assignedWaiter = null;
      //   }
      //   await this.storeProvider.updateTables(store);
      // }
      this.userProvider.deleteUser(waiter.email).then(async () => {
        await this.userProvider.delete(waiter);
        this.loadingProvider.dismiss();
      });
    });
    let btn2 = document.getElementById('btnGiveOptionsCancel');
    btn2.addEventListener('click', (e: Event) => {
      Swal.close();
    });
  }

  editUserRol(user: User) {
    let modal = this.modalCtrl.create(ADMIN_PAGES.MODAL_USER_TYPE_PAGE, {
      user: user,
    });
    modal.present();
  }

  ionViewDidLeave() {
    if (this.userSubscription) {
      this.userSubscription.unsubscribe();
    }
  }
}
