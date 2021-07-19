import { Component } from '@angular/core';
import {
  AlertController,
  Events,
  IonicPage,
  LoadingController,
  NavParams,
  ViewController,
} from 'ionic-angular';
import * as Enums from '../../app/enums';
import { Store } from '../../models/store';
import { AuditProvider } from '../../providers/audit/audit';
import { CategoryProvider } from '../../providers/category/category';
import { CommonCodeProvider } from '../../providers/common-code/common-code';
import { MSG_MENU_DELTE_ITEM_WARNING } from '../../providers/errors';
import { ItemProvider } from '../../providers/item/item';
import { LoadingProvider } from '../../providers/loading/loading';
import { PromotionsProvider } from '../../providers/promotions/promotions';
import { StoreProvider } from '../../providers/store/store';
import { UserProvider } from '../../providers/user/user';

@IonicPage()
@Component({
  selector: 'page-item-pop-over',
  templateUrl: 'item-pop-over.html',
})
export class ItemPopOverPage {
  item: any;
  promotion: any;
  categoryStore: any;
  store: Store;

  constructor(
    public navParams: NavParams,
    public viewCtrl: ViewController,
    public events: Events,
    public userProvider: UserProvider,
    public itemProvider: ItemProvider,
    public loadingCtrl: LoadingController,
    private promotionProvider: PromotionsProvider,
    private storeProvider: StoreProvider,
    private alertCtrl: AlertController,
    private commonProvider: CommonCodeProvider,
    private loadingProvider: LoadingProvider,
    private categoryProvider: CategoryProvider,
    private auditProvider: AuditProvider
  ) {
    this.item = this.navParams.get('item');
    this.promotion = this.navParams.get('promotion');
    this.store = this.storeProvider.getCurrent();
  }

  deletePromotion() {
    let loader = this.loadingCtrl.create({
      content: 'Borrando promoción ...',
    });
    loader.present();
    this.promotionProvider.remove(this.promotion.id);
    loader.dismiss();
    this.viewCtrl.dismiss();
  }

  validateMenus() {
    let missingItems;
    this.storeProvider.getPreLoadedMenusOnce().then((res) => {
      let allMenus: any = res;
      if (allMenus && allMenus.menu) {
        allMenus = allMenus.menu;
        this.itemProvider.findByStoreOnce(this.store.id).then((res) => {
          let items: any = res;
          items = items.filter((it) => {
            return it.id != this.item.id;
          });
          let i = 0;
          let menu;
          this.categoryProvider.returnAllCats().then((all) => {
            let categories = all;
            while (i < allMenus.length && !missingItems) {
              menu = allMenus[i];
              missingItems = this.itemProvider.validateMenuData(
                menu,
                categories,
                items
              );
              i++;
            }
            if (missingItems) {
              this.commonProvider.showConfirmationSwal(
                MSG_MENU_DELTE_ITEM_WARNING,
                () => {
                  this.continueDeleteItemFlow(allMenus);
                }
              );
            } else {
              this.continueDeleteItemFlow(null);
            }
          });
        });
      } else {
        this.continueDeleteItemFlow(null);
      }
    });
  }

  continueDeleteItemFlow(allMenus) {
    const alert = this.alertCtrl.create({
      title: 'Atencion!',
      subTitle: 'Borrar item ' + this.item.name,
      message: 'Para confirmar el borrado escriba el nombre del item',
      inputs: [{ type: 'text', placeholder: 'nombre', name: 'item' }],
      buttons: [
        {
          text: 'Borrar',
          handler: (e) => {
            if (e.item.trim() === this.item.name.trim()) {
              if (this.item.pendingAproval) {
                let cat = this.storeProvider
                  .getCategories()
                  .find((cs) => cs.id == this.item.categoryId);
                cat.pendingItems -= 1;
                this.storeProvider.updateCategoryStore(cat);
                this.itemProvider.removePending(this.item.id);
              }
              this.viewCtrl.dismiss();
              this.auditProvider.saveItemRecord(
                this.store,
                this.item,
                null,
                this.userProvider.getCurrentUser(),
                Enums.AuditActions.DELETE,
                Enums.AuditType.ITEM
              );
              this.itemProvider.remove(this.item.id).then((res) => {
                this.loadingProvider.dismiss();
                if (allMenus) {
                  this.storeProvider.updatePreLoadedMenus(allMenus);
                }
              });
            } else {
              this.commonProvider.showErrorMsg('Nombres no coinciden');
              this.loadingProvider.dismiss();
            }
          },
        },
        {
          text: 'Cancelar',
          role: 'cancel',
          handler: () => {
            this.loadingProvider.dismiss();
          },
        },
      ],
    });
    alert.present();
  }

  deleteItem() {
    this.loadingProvider.present('Borrando ítem...');
    this.validateMenus();
  }

  deactivate() {
    this.itemProvider.updateActive(this.item.id, false);
    if (this.item.pendingAproval) {
      this.itemProvider.updatePendingIsActive(this.item.id, false);
    }
    this.viewCtrl.dismiss();
  }

  activate() {
    this.itemProvider.updateActive(this.item.id, true);
    if (this.item.pendingAproval) {
      this.itemProvider.updatePendingIsActive(this.item.id, true);
    }
    this.viewCtrl.dismiss();
  }
}
