import { LoadingProvider } from './../../providers/loading/loading';
import { RegisterPage } from './../register/register';
import { Component } from '@angular/core';
import { NavController, MenuController, Events, NavParams, ModalController } from 'ionic-angular';
import { Store } from "../../models/store";
import { StoreProvider } from "../../providers/store/store";
import { User } from '../../models/user';
import { UserProvider } from '../../providers/user/user';
import Swal from 'sweetalert2';
import * as Enums from '../../app/enums';
import { CommonCodeProvider } from '../../providers/common-code/common-code';
import { ModalmessagesPage } from '../modalmessages/modalmessages';


@Component({
  selector: 'page-waiters',
  templateUrl: 'waiters.html',
})
export class WaitersPage {
  resto: Store;
  waiters: Array<User>;
  casheers: Array<User>;
  searchTerm: String;
  userTypeList: string;
  allBadges: any;
  pinMenu: boolean;
  messageBadge: number = 0;
  restoType: any;

  constructor(public nav: NavController, public storeProvider: StoreProvider,
    public userProvider: UserProvider, public menu: MenuController, public events: Events,
    public navParams: NavParams, private modalCtrl: ModalController, private commonCodeProvider: CommonCodeProvider) {
    this.restoType = this.userProvider.getTypeOfRestaurant();
    this.events.subscribe('badges', (allbadges) => {
      this.allBadges = allbadges;
    });
    this.allBadges = this.commonCodeProvider.getAllBadges();
    this.pinMenu = this.userProvider.getPinUnPin();
    this.events.subscribe("pinUnPin", value => {
      this.pinMenu = value;
    });

    this.searchTerm = "";


    if (this.restoType == Enums.typeOfRestaurant.onlyTa) {
      this.userTypeList = Enums.userType.cahseer;
    } else {
      this.userTypeList = Enums.userType.waiter;
    }
    this.resto = this.storeProvider.getCurrent();
    this.getNewMessages();
    this.userProvider.getWaiters(this.resto.id).subscribe(res => {
      this.waiters = res;
    });
    this.userProvider.getCajero(this.resto.id).subscribe(res => {
      this.casheers = res;
    });

  }

  newUser() {
    this.nav.push(RegisterPage, { userType: true, restoType: this.restoType });
  }

  edit(user) {
    this.nav.push(RegisterPage, { edit: user, restoType: this.restoType });
  }

  delete(waiter: User) {
    Swal({
      type: 'info',
      title: 'Eliminar usuario',
      html: '¿Seguro de que quiere eliminar éste usuario?' +
        '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsAccept" type="button" role="button"" class="customSwalBtnRed">' + 'Eliminar' + '</button>' +
        '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsCancel" type="button" role="button"" class="customSwalBtnGreen">' + 'Cancelar' + '</button>',
      showCancelButton: false,
      showConfirmButton: false,
    });
    let btn = document.getElementById("btnGiveOptionsAccept");
    btn.addEventListener("click", (e: Event) => {
      this.userProvider.deleteUser(waiter.email).then(() => {
        this.userProvider.delete(waiter);
      });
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

  getNewMessages(){
    this.commonCodeProvider.getNewMessages(this.resto.id).subscribe(m=>{
      this.messageBadge = m.length;
    })
  }

  showMessages(){
    this.commonCodeProvider.getUnreadMessagesForStore(this.resto.id).then(m=>{
      let messages: any = m
      messages.forEach(mess=>{
        this.commonCodeProvider.updateMessageRead(mess);
      });
    });
    this.messageBadge = 0;
    let modalMessages = this.modalCtrl.create(ModalmessagesPage, {storeId: this.resto.id})
    modalMessages.present();
  }
}
