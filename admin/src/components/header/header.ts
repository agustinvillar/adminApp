import { Component, Input } from '@angular/core';
import { MenuController, Events, ModalController } from 'ionic-angular';
import { UserProvider } from '../../providers/user/user';
import { CommonCodeProvider } from '../../providers/common-code/common-code';
import { ModalmessagesPage } from '../../pages/modalmessages/modalmessages';
import { Store } from '../../models/store';
import { StoreProvider } from '../../providers/store/store';
import { Subscription } from 'rxjs';
import { NotificationBadgesProvider } from '../../providers/notificationBadges/notificationBadges';

@Component({
  selector: 'header',
  templateUrl: 'header.html'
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

  constructor(
    public menu: MenuController, public userProvider: UserProvider, public events: Events,
    public modalCtrl: ModalController, public commonCodeProvider: CommonCodeProvider,
    public storeProvider: StoreProvider, public notificationsBadgesProvider: NotificationBadgesProvider
  ) { 
    this.pinMenu = this.userProvider.getPinUnPin();
    this.events.subscribe("pinUnPin", value => {
      this.pinMenu = value;
    });
    this.store = this.storeProvider.getCurrent();
    this.setNotificationsBadge();
    this.getNewMessages();
  }

  openMenu() {
    this.menu.open();
  }

  setNotificationsBadge() {
    this.events.subscribe('badges', (allbadges) => {
      this.allBadges = allbadges;
    });
    this.allBadges = this.notificationsBadgesProvider.getAllBadges();
  }

  getNewMessages() {
    let sub = this.commonCodeProvider.getNewMessages(this.store.id).subscribe(m => {
      this.messageBadge = m.length;
    });
    this.subscriptionsArray.push(sub);
  }

  showMessages() {
    this.commonCodeProvider.getUnreadMessagesForStore(this.store.id).then(m=>{
      let messages: any = m
      messages.forEach(mess=>{
        this.commonCodeProvider.updateMessageRead(mess);
      });
    });
    this.messageBadge = 0;
    let modalMessages = this.modalCtrl.create(ModalmessagesPage, { storeId: this.store.id })
    modalMessages.present();
  }

  submit() {
    this.events.publish(this.submitAction); 
  }

  ionViewWillLeave() {
    this.subscriptionsArray.forEach(sub => { if (sub) sub.unsubscribe() });
    this.events.unsubscribe('badges');
  }
}
