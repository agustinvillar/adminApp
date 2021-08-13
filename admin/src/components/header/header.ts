import { Component, Input } from '@angular/core';
import { Events, MenuController, ModalController } from 'ionic-angular';
import { Subscription } from 'rxjs';
import { userType } from '../../app/enums';
import { ModalCashActionPage } from '../../pages/modal-cash-action/modal-cash-action';
import { CashRegisterProvider } from '../../providers/cashRegister/cashRegister';

import { Store } from '../../models/store';
import { MessagesProvider } from '../../providers/messages/messages';
import { NotificationBadgesProvider } from '../../providers/notificationBadges/notificationBadges';
import { ADMIN_PAGES } from '../../providers/pages';
import { StoreProvider } from '../../providers/store/store';
import { UserProvider } from '../../providers/user/user';
@Component({
  selector: 'header',
  templateUrl: 'header.html',
})
export class HeaderComponent {
  @Input() pageTitle: string;
  @Input() showMenuButton: boolean = true;
  @Input() submitAction: string = '';
  @Input() submitDisabled: boolean = false;

  pinMenu: boolean;
  allBadges: any;
  messageBadge: number = 0;
  store: Store;
  subscriptionsArray: Array<Subscription> = [];
  isMarket: boolean;
  cashIcon: boolean = false;
  constructor(
    public menu: MenuController, public userProvider: UserProvider, public events: Events,
    public storeProvider: StoreProvider, public notificationsBadgesProvider: NotificationBadgesProvider,
    public messagesProvider: MessagesProvider, public modalCtrl: ModalController,
    private cashRegisterProvider: CashRegisterProvider,
  ) {
    this.pinMenu = this.userProvider.getPinUnPin();
    this.events.subscribe('pinUnPin', (value) => {
      this.pinMenu = value;
    });
    setTimeout(() => {
      let user = this.userProvider.getCurrentUser();
      this.isMarket = user.userType == userType.MARKET;
      if (!this.isMarket) {
        this.store = this.storeProvider.getCurrent();
        this.setNotificationsBadge();
        this.getNewMessages();
        this.cashIcon = this.cashRegisterProvider.getCurrentCashRegister() && this.store.moduleCashRegister;
        let cashSub = this.cashRegisterProvider.cashSubject.subscribe(res => {
          this.cashIcon = res && this.store.moduleCashRegister;
        });
        this.subscriptionsArray.push(cashSub);
      }
    }, 3000);
  }

  openMenu() {
    this.menu.open();
  }

  setNotificationsBadge() {
    let sub = this.notificationsBadgesProvider
      .getAllBadges()
      .subscribe((badges) => (this.allBadges = badges));
    this.subscriptionsArray.push(sub);
  }

  getNewMessages() {
    let sub = this.messagesProvider
      .getNewMessages()
      .subscribe((m) => (this.messageBadge = m.length));
    this.subscriptionsArray.push(sub);
  }

  showMessages() {
    this.messagesProvider.readAll();
    this.messageBadge = 0;
    let modalMessages = this.modalCtrl.create(ADMIN_PAGES.MODAL_MSGS_PAGE);
    modalMessages.present();
  }

  cashAdd() {
    this.cashModal(true);
  }

  cashRemove() {
    this.cashModal(false);
  }

  cashModal(adding) {
    let modalMessages = this.modalCtrl.create(ADMIN_PAGES.MODAL_CASH_ACTION_PAGE, { isAdding: adding }, { cssClass: 'modal-medium' })
    modalMessages.present();
  }

  submit() {
    this.events.publish(this.submitAction);
  }

  ionViewWillLeave() {
    this.subscriptionsArray.forEach((sub) => {
      if (sub) sub.unsubscribe();
    });
  }
}
