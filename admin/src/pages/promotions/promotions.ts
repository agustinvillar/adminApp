import { Component } from '@angular/core';
import { IonicPage, NavController, NavParams, ActionSheetController, Events, MenuController, PopoverController, ModalController } from 'ionic-angular';
import { PromotionsProvider } from '../../providers/promotions/promotions';
import { StoreProvider } from '../../providers/store/store';
import { PromotionsdetailPage } from '../promotionsdetail/promotionsdetail';
import { Store } from '../../models/store';
import { Promotions } from '../../models/promotions';
import moment from 'moment';
import { UserProvider } from '../../providers/user/user';
import { GeneralProvider } from '../../providers/API/general/general';
import { PromotionPopOverPage } from '../promotion-pop-over/promotionPopOver';
import { ModalmessagesPage } from '../modalmessages/modalmessages';
import { CommonCodeProvider } from '../../providers/common-code/common-code';
import { Subscription } from 'rxjs';


/**
 * Generated class for the PromotionsPage page.
 *
 * See https://ionicframework.com/docs/components/#navigation for more info on
 * Ionic pages and navigation.
 */

@Component({
  selector: 'page-promotions',
  templateUrl: 'promotions.html',
})
export class PromotionsPage {
  store: Store;
  promotions: Array<Promotions>
  allBadges: any;
  pinMenu: boolean;
  messageBadge: number = 0;
  subscription:Subscription;

  constructor(public navCtrl: NavController, public navParams: NavParams, public promotionsProvider: PromotionsProvider,
    public storeProvider: StoreProvider, public nav: NavController, public actionSheetCtrl: ActionSheetController,
    public events: Events, public menu: MenuController, public userProvider: UserProvider, public generalProvider: GeneralProvider,
    public popoverCtrl: PopoverController, private modalCtrl: ModalController, private commonCodeProvider: CommonCodeProvider) {
    this.events.subscribe('badges', (allbadges) => {
      this.allBadges = allbadges;
    });
    this.allBadges = this.commonCodeProvider.getAllBadges();
    this.store = storeProvider.getCurrent();
    this.pinMenu = this.userProvider.getPinUnPin();
    this.events.subscribe("pinUnPin", value => {
      this.pinMenu = value;
    });
    this.promotions = storeProvider.getPromotions();
    for (let i = 0; i < this.promotions.length; i++) {
      if (this.generalProvider.getCalculatedTime().isAfter(this.promotions[i].dateTo)) {
        storeProvider.removePromotion(this.promotions[i]);
      }
    }
  }

  viewProm(promotion) {
    this.nav.push(PromotionsdetailPage, { promotion: promotion });
    this.promotions = this.storeProvider.getPromotions();
  }
  addProm() {
    this.nav.push(PromotionsdetailPage, { promotions: this.promotions });
    this.promotions = this.storeProvider.getPromotions();

  }
  openMenu() {
    this.menu.open();
  }
  showOptions(promotion) {
    let actionSheet = this.actionSheetCtrl.create({
      title: 'Acción',
      buttons: [
        {
          text: 'Eliminar',
          role: 'destructive',
          handler: () => {
            this.storeProvider.removePromotion(promotion);
            this.promotions = this.storeProvider.getPromotions();
          }
        }, {
          text: 'Cancelar',
          role: 'cancel',
          handler: () => {
          }
        }
      ]
    });
    actionSheet.present();
  }
  
  chooseFile() {
    document.getElementById('item-thumb').click();
  }
  presentPopover(myEvent, promotion) {
    let popover = this.popoverCtrl.create(PromotionPopOverPage, { promotion: promotion });
    popover.present({
      ev: myEvent,
    })
  }

  getNewMessages(){
    this.commonCodeProvider.getNewMessages(this.store.id).subscribe(m=>{
      this.messageBadge = m.length;
    })
  }

  showMessages(){
    this.commonCodeProvider.getUnreadMessagesForStore(this.store.id).then(m=>{
      let messages: any = m
      messages.forEach(mess=>{
        this.commonCodeProvider.updateMessageRead(mess);
      });
    });
    this.messageBadge = 0;
    let modalMessages = this.modalCtrl.create(ModalmessagesPage, {storeId: this.store.id})
    modalMessages.present();
  }
  
  ionViewWillEnter() {
    this.subscription = this.storeProvider.storeSubject.subscribe(res => {
      this.promotions = this.storeProvider.getPromotions();
      for (let i = 0; i < this.promotions.length; i++) {
        if (this.generalProvider.getCalculatedTime().isAfter(this.promotions[i].dateTo)) {
          this.storeProvider.removePromotion(this.promotions[i]);
        }
      }
    });
  }
  ionViewDidLeave() {
    if (this.subscription) this.subscription.unsubscribe();
  }
}
