import { Component, Input } from '@angular/core';
import { IonicPage, NavController, NavParams, ViewController, ModalController, Events } from 'ionic-angular';
import { CategoryStore } from '../../models/categoryStore';
import { StoreProvider } from '../../providers/store/store';
import { ItemProvider } from '../../providers/item/item';
import { ModalAddItemPage } from '../modal-add-item/modal-add-item';
import { ModalPage } from '../abstracts/modal';
import { TableOpening } from '../../models/tableOpening';
import { TableMovementsProvider } from '../../providers/tableMovements/tableMovements';
import { Subscription } from 'rxjs';
import { ERROR_CANT_ADD_ORDER } from '../../providers/errors';
import Swal from 'sweetalert2';
import { AdminOrder } from '../../models/adminOrder';
import { AdminTableOrder } from '../../models/adminTableOpening';

/**
 * Generated class for the ModalAddOrderPage page.
 *
 * See https://ionicframework.com/docs/components/#navigation for more info on
 * Ionic pages and navigation.
 */
@Component({
  selector: 'page-modal-add-order',
  templateUrl: 'modal-add-order.html',
})
export class ModalAddOrderPage extends ModalPage {
  tableOpeningFamilyRef: string;
  tableOpening: TableOpening;
  order: AdminOrder;
  categoryStore: Array<CategoryStore>;
  itemsInCategories: Array<any>;
  subscription: Subscription;

  constructor(public viewCtrl: ViewController, public events: Events, public navCtrl: NavController, public navParams: NavParams,
    public storeProvider: StoreProvider, public itemProvider: ItemProvider,
    public modalCtrl: ModalController, public tableMovementsProvider: TableMovementsProvider) {
    super(viewCtrl, events)
  }


  ionViewDidLoad() {
    this.itemsInCategories = [];
    this.categoryStore = this.storeProvider.getCategories();
    this.categoryStore = this.categoryStore.sort(function(a, b) {
      let nameA = a.name.toUpperCase(); // ignore upper and lowercase
      let nameB = b.name.toUpperCase(); // ignore upper and lowercase
      if (nameA < nameB) {
        return -1;
      }
      if (nameA > nameB) {
        return 1;
      }
      return 0;
    }).filter(cat => {
      return cat.isActive != false;
    });
    let category;
    for (let i = 0; i < this.categoryStore.length; i++) {
      category = this.categoryStore[i];
      this.itemsInCategories.push({ catId: category.id, catName: category.name, photo: category.photo, items: null, show: false })
    }
    this.tableOpening = this.navParams.get('tableOpening');
    this.tableOpeningFamilyRef = this.navParams.get('tableOpeningFamilyRef');
    this.order = this.navParams.get('order');
    this.fillItemsArrayAsync();
    if (this.tableOpening) {
      this.subscription = this.tableMovementsProvider.getFamilyByIdSubscription(this.tableOpeningFamilyRef).subscribe(res => {
        this.tableOpening = this.tableMovementsProvider.getTableOpeningFromFamily(res, this.tableOpening.userId);
        if (this.tableMovementsProvider.orderCantBeAdded(this.tableOpening)) {
          this.showErrorMessage(ERROR_CANT_ADD_ORDER);
          this.dismiss();
        }
      });
    } else if (this.order) {

    } else return;



  }

  ionViewDidLeave() {
    if (this.subscription) this.subscription.unsubscribe();
  }

  async fillItemsArrayAsync() {
    let items;
    let storeId = this.storeProvider.getCurrent().id;
    let category;
    for (let i = 0; i < this.itemsInCategories.length; i++) {
      category = this.itemsInCategories[i];
      items = await this.itemProvider.findByCategoryOnce(category.catId, storeId);
      category.items = items;
    }
  }

  toggleViewItems(i) {
    this.itemsInCategories[i].show = !this.itemsInCategories[i].show;
  }

  dismiss() {
    this.viewCtrl.dismiss();
  }

  addItem(item) {
    let params: any = { item: item };
    if (this.tableOpening) {
      params.tableOpening = this.tableOpening;
      params.tableOpeningFamilyRef = this.tableOpeningFamilyRef;
    } else {
      if (this.order instanceof AdminTableOrder) console.log("soy si");
      params.order = this.order;
    }
    let modal = this.modalCtrl.create(ModalAddItemPage, params);
    modal.onDidDismiss((data) => {
      if (data && (data.addedItem || data.cantAddItem)) {
        this.dismiss();
      }
    });
    modal.present();
  }

  showErrorMessage(message: string) {
    Swal({
      type: 'info',
      title: 'Error',
      html: message +
        '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsAccept" type="button" role="button"" class="customSwalBtnRed">' + 'Aceptar' + '</button>',
      showCancelButton: false,
      showConfirmButton: false,
    });
    let btn3 = document.getElementById("btnGiveOptionsAccept");
    btn3.addEventListener("click", (e: Event) => {
      Swal.close();
    });
  }



}
