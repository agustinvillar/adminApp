import { Component } from '@angular/core';
import { NavController, ActionSheetController, MenuController, Events, Loading, LoadingController, ModalController } from 'ionic-angular';
import { StoreProvider } from "../../providers/store/store";
import { Table } from "../../models/table";
import { Store } from "../../models/store";
import { TablesDetailPage } from "../tablesDetail/tablesDetail";
import { PopoverController } from 'ionic-angular';
import { TablepopoverPage } from '../tablepopover/tablepopover';
import { UserProvider } from '../../providers/user/user';
import { Subscription } from 'rxjs';
import { ModalmessagesPage } from '../modalmessages/modalmessages';
import { CommonCodeProvider } from '../../providers/common-code/common-code';

 
@Component({
  selector: 'page-tables',
  templateUrl: 'tables.html',
})
export class TablesPage {
  store: Store
  tables: Array<Table>;
  table: Table
  tablesCount: any;
  messageBadge: number = 0;
  pinMenu: boolean;
  allBadges: any;
  subjectSubscription:Subscription;
  loading:Loading;

  constructor(
    public nav: NavController, public actionSheetCtrl: ActionSheetController,
    public storeProvider: StoreProvider, public popoverCtrl: PopoverController,
    public menu: MenuController, public loadingCtrl: LoadingController,
    public events: Events, public userProvider: UserProvider, private commonCodeProvider: CommonCodeProvider,
    private modalCtrl: ModalController
  ) {
    this.events.subscribe('badges', (allbadges)=>{
      this.allBadges = allbadges;
    });
    this.allBadges = this.commonCodeProvider.getAllBadges();
    this.pinMenu = this.userProvider.getPinUnPin();
    this.events.subscribe("pinUnPin", value => {
      this.pinMenu = value;
    });
    this.store = storeProvider.getCurrent();
    this.getNewMessages();
  }


  ionViewDidLeave(){
    this.subjectSubscription.unsubscribe();
  }
  ionViewWillEnter(){
    this.subjectSubscription =this.storeProvider.tableSubject.subscribe(res=>{
      this.tables = res;
    });
  }

  // view table detail
  viewCat(cat) {
    this.nav.push(TablesDetailPage, { table: cat });
    this.tables = this.storeProvider.getTables();
  }

  // go to add table page
  addCat() {
    this.nav.push(TablesDetailPage, { tables: this.tables });
    this.tables = this.storeProvider.getTables();
  }

  // show options
  showOptions(table) {
    this.table = Object.assign({}, table);
    let actionSheet = this.actionSheetCtrl.create({
      title: 'Acción',
      buttons: [
        {
          text: 'Eliminar',
          role: 'destructive',
          handler: () => {
            this.loading = this.loadingCtrl.create({
              content: 'Eliminando mesa ...',
              duration: 2000,
            });
            this.loading.present();
            this.storeProvider.removeTable(table).then(res=>{
              this.loading.dismiss();
            })
            this.tables = this.storeProvider.getTables();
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

  presentPopover(myEvent, table) {
    let popover = this.popoverCtrl.create(TablepopoverPage, { tables: table });
    popover.present({
      ev: myEvent,
    })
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
