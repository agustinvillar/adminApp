import { Component } from '@angular/core';
import { NavController, ModalController, Events, MenuController, Loading, LoadingController } from 'ionic-angular';
import { Store } from '../../models/store';
import { StoreProvider } from '../../providers/store/store';
import { TableOpeningFamily } from '../../models/tableOpeningFamily';
import { TableMovementsProvider } from '../../providers/tableMovements/tableMovements';
import { ModalRestoActivityPage } from '../modalRestoActivity/modalRestoActivity';
import { OrderPage } from '../order/order';
import { TableOpening } from '../../models/tableOpening';
import { UserProvider } from '../../providers/user/user';
import { CommonCodeProvider } from '../../providers/common-code/common-code';
import { ModalmessagesPage } from '../modalmessages/modalmessages';

/**
 * Generated class for the PreviewRestoModalPage page.
 *
 * See https://ionicframework.com/docs/components/#navigation for more info on
 * Ionic pages and navigation.
 */

@Component({
  selector: 'page-pendingTables',
  templateUrl: 'pendingTables.html',
})
export class PendingTablesPage {

  public store: Store;
  public pendingTables;
  pinMenu: boolean;
  allBadges: any;
  loading: Loading;
  messageBadge: number = 0;

  constructor(
    public navCtrl: NavController, public storeProvider: StoreProvider, public tableMovementsProvider: TableMovementsProvider,
    public modalCtrl: ModalController, public events: Events, public menu: MenuController, public loadingCtrl: LoadingController,
    public userProvider: UserProvider, private commonCodeProvider: CommonCodeProvider
  ) {
    this.events.subscribe('badges', (allbadges) => {
      this.allBadges = allbadges;
    });
    this.allBadges = this.commonCodeProvider.getAllBadges();
    this.pinMenu = this.userProvider.getPinUnPin();
    this.events.subscribe("pinUnPin", value => {
      this.pinMenu = value;
    });
    this.store = this.storeProvider.getCurrent();
    this.getNewMessages();
    this.loading = this.loadingCtrl.create({
      content: 'Cargando mesas ...',
    });
    this.loading.present();
    this.filterTheCorrectPendings();
  }

  async filterTheCorrectPendings() {
    this.storeProvider.getPendingTables().subscribe(res => {
      this.pendingTables = res;
    })
    this.loading.dismiss();
  }

  async viewMovement(movement: TableOpeningFamily) {
    let modal = this.modalCtrl.create(ModalRestoActivityPage, { pending: movement, fromPending: true });
    modal.onDidDismiss(data => {
      if (data != null) {
        if (data.goToOrders == true) {
          this.navCtrl.setRoot(OrderPage, { 'order': data.order });
        }
      }
    });
    modal.present();
  }

  openMenu() {
    this.menu.open();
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
}
