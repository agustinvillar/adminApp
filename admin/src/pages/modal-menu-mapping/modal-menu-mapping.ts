import { Component } from '@angular/core';
import {
  IonicPage,
  NavController,
  NavParams,
  ViewController,
} from 'ionic-angular';
import { DragulaService } from 'ng2-dragula';
import { Subscription } from 'rxjs';
import Swal from 'sweetalert2';
import { Item } from '../../models/item';
import { NewCategory } from '../../models/newCategory';
import { PreLoadedMenu } from '../../models/PreLoadedMenu';
import { Store } from '../../models/store';
import { GeneralProvider } from '../../providers/API/general/general';
import { CategoryProvider } from '../../providers/category/category';
import { CommonCodeProvider } from '../../providers/common-code/common-code';
import { CustomCategoryProvider } from '../../providers/customCategory/customCategory';
import { MSG_MENU_MISSING_ITEMS } from '../../providers/errors';
import { ItemProvider } from '../../providers/item/item';
import { LoadingProvider } from '../../providers/loading/loading';
import { StoreProvider } from '../../providers/store/store';

@IonicPage()
@Component({
  selector: 'page-modal-menu-mapping',
  templateUrl: 'modal-menu-mapping.html',
})
export class ModalMenuMappingPage {
  totalCategories: Array<NewCategory>;
  categoriesWithItems: Array<NewCategory>;
  subscription: Subscription;
  selectedCat: any;
  items: any = [];
  menuArray: Array<PreLoadedMenu>;
  store: Store;
  menu: PreLoadedMenu;
  hidden: Array<boolean> = [];
  addingTitle: string;
  selectedCustomCat: any;
  changesSaved: boolean = false;
  itemSubscription: Subscription;
  discount: string;
  activated: boolean;
  table: boolean;
  takeAway: boolean;
  market: boolean;

  constructor(
    public navCtrl: NavController,
    public navParams: NavParams,
    private categoryProvider: CategoryProvider,
    private customCategoryProvider: CustomCategoryProvider,
    private viewCtrl: ViewController,
    private itemProvider: ItemProvider,
    public storeProvider: StoreProvider,
    private dragulaService: DragulaService,
    private commonProvider: CommonCodeProvider,
    private loadingProvider: LoadingProvider,
    private generalProvider: GeneralProvider
  ) {
    this.store = this.storeProvider.getCurrent();
    this.menu = this.navParams.get('menu');
    this.menuArray = this.navParams.get('menuArray');
    this.categoryProvider.returnAllCats().then((all) => {
      this.totalCategories = all;
      this.sortCategoriesWithItems();
      this.validateMenuData();
    });
    this.dragulaService.destroy('menuDrag');
    this.dragulaService.createGroup('menuDrag', {
      revertOnSpill: true,
      copy: (el, source) => {
        return source.id === 'right';
      },
      copyItem: (item: Item) => {
        return this.commonProvider.cloneObject(item);
      },
      accepts: (el, target, source, sibling) => {
        // To avoid dragging from right to left container
        return target.id !== 'right' && source.id == 'right';
      },
    });
    this.subscription = this.dragulaService.dropModel().subscribe((value) => {
      if (value.name == 'menuSecDrag') {
        this.menu.categories = value.sourceModel;
      } else {
        let cate = this.menu.categories[value.target.id];
        if (value.source.id == 'right') {
          let itemExists = cate.items.find((it) => {
            return it.id == value.item.id;
          });
          if (!itemExists)
            cate.items.push({ id: value.item.id, name: value.item.name });
        }
      }
    });
    this.destroySecDrag();
    this.createSecDrag();
  }

  sortCategoriesWithItems() {
    this.categoriesWithItems = [];
    for (let category of this.totalCategories) {
      for (let cat of this.store.categoryStore) {
        if (category.id == cat.id) this.categoriesWithItems.push(category);
      }
    }
  }

  dragging(j) {
    for (let i in this.menu.categories) {
      this.hidden[i] = true;
    }
  }

  showContent(j) {
    this.hidden[j] = !this.hidden[j];
  }

  deleteSection(sect) {
    this.commonProvider.showConfirmationSwal(
      '¿Seguro que desea eliminar la sección?',
      () => {
        this.menu.categories = this.menu.categories.filter((cat) => {
          return cat.catId != sect.catId;
        });
      }
    );
  }

  deleteItem(sect, item) {
    sect.items = sect.items.filter((it) => {
      return it.id != item.id;
    });
  }

  destroySecDrag() {
    this.dragulaService.destroy('menuSecDrag');
  }

  createSecDrag() {
    this.destroySecDrag();
    this.dragulaService.createGroup('menuSecDrag', {
      revertOnSpill: true,
      accepts: (el, target, source, sibling) => {
        // To avoid dragging from right to left container
        return target.id == 'cats';
      },
    });
  }

  sortList(cate) {
    cate.items.sort(function (a, b) {
      let nameA = a.name.toUpperCase(); // ignore upper and lowercase
      let nameB = b.name.toUpperCase(); // ignore upper and lowercase
      if (nameA < nameB) {
        return -1;
      }
      if (nameA > nameB) {
        return 1;
      }
      return 0;
    });
  }

  ionViewDidLoad() {}
  ionViewDidLeave() {
    if (this.subscription) this.subscription.unsubscribe();
  }

  dismiss() {
    this.viewCtrl.dismiss();
  }

  save() {
    this.loadingProvider.present('guardando cambios');
    this.commonProvider.showConfirmationSwal(
      'Desea guardar los cambios?',
      () => {
        this.menu.dateModified = this.generalProvider
          .getCalculatedTime()
          .format('YYYY-MM-DD HH:mm');
        this.storeProvider.updatePreLoadedMenus(this.menuArray).then((res) => {
          this.loadingProvider.dismiss();
          this.changesSaved = true;
          this.viewCtrl.dismiss();
        });
      }
    );
  }

  savePromotion(category) {
    if (
      this.discount == '' ||
      Number(this.discount) < 1 ||
      !this.discount ||
      !(this.discount.length > 0)
    ) {
      return this.commonProvider.showErrorMsg(
        'Debe ingresar un descuento válido'
      );
    }
    this.discount = this.discountInput(this.discount);
    category.promotions = {
      activated: this.activated,
      discount: this.discount,
      takeAway: this.takeAway,
      table: this.table,
      market: this.market,
      storeId: this.store.id,
    };
    this.commonProvider.showSuccessMsg('¡Promoción guardada con éxito!');
  }

  deletePromotion(category) {
    category.promotions = null;
    this.commonProvider.showSuccessMsg('¡Promoción eliminada con éxito!');
  }

  async ionViewCanLeave() {
    let resolveLeaving;
    if (!this.changesSaved) {
      const canLeave = new Promise<Boolean>(
        (resolve) => (resolveLeaving = resolve)
      );
      Swal({
        title: 'Desea salir sin guardar los cambios?',
        type: 'question',
        html:
          '<br><br><div class="swalButtonContainer"><button id="btnCashConfirmationCancel" type="button" role="button"" class="customSwalBtnRed">' +
          'Cancelar' +
          '</button>' +
          '<button id="btnCashConfirmationOk" type="button" role="button" class="customSwalBtnGreen" >' +
          'Proseguir' +
          '</button><br></div>',
        showCancelButton: false,
        allowOutsideClick: false,
        showConfirmButton: false,
      });
      let btn = document.getElementById('btnCashConfirmationOk');
      btn.addEventListener('click', (e: Event) => {
        Swal.close();
        resolveLeaving(true);
      });
      let btn2 = document.getElementById('btnCashConfirmationCancel');
      btn2.addEventListener('click', (e: Event) => {
        Swal.close();
        resolveLeaving(false);
      });
      return canLeave;
    } else {
      this.changesSaved = false;
      return true;
    }
  }

  selectCat($event) {
    this.items = [];
    if (this.itemSubscription) this.itemSubscription.unsubscribe();
    this.itemSubscription = this.itemProvider
      .findByCategory(this.selectedCat.id)
      .subscribe(async (items) => {
        this.items = items;
        this.items.sort((a, b) => {
          if (a.name > b.name) {
            return 1;
          }
          if (a.name < b.name) {
            return -1;
          }
          return 0;
        });
      });
  }

  addSection() {
    if (!this.selectedCustomCat) {
      this.commonProvider.showErrorMsg('Seleccione una categoría');
    } else {
      let existsAlready = this.menu.categories.find((cat) => {
        return cat.catId == this.selectedCustomCat.id;
      });
      if (existsAlready) {
        this.commonProvider.showErrorMsg('La categoría ya existe');
      } else {
        this.menu.categories.push({
          catId: this.selectedCustomCat.id,
          items: [],
        });
        this.validateMenuData();
      }
    }
  }

  validateMenuData() {
    this.loadingProvider.present('cargando carta...');
    this.itemProvider.findByStoreOnce(this.store.id).then((res) => {
      let items: any = res;
      let missingItems = this.itemProvider.validateMenuData(
        this.menu,
        this.totalCategories,
        items
      );
      if (missingItems) {
        this.commonProvider.showErrorMsg(MSG_MENU_MISSING_ITEMS);
        this.storeProvider.updatePreLoadedMenus(this.menuArray).then((res) => {
          this.loadingProvider.dismiss();
        });
      } else {
        this.loadingProvider.dismiss();
      }
    });
  }

  discountInput(input) {
    let porcentajes: RegExpExecArray = new RegExp(
      /[1-9][0-9]?(\.[0-9]{1,2})?/
    ).exec(input);
    if (!porcentajes) return '';
    let porcentaje: string =
      porcentajes.length > 0 &&
      Number(porcentajes[0]) <= 100 &&
      Number(porcentajes[0]) > 0
        ? porcentajes[0] + '%'
        : '';

    if (porcentaje.includes('.00')) porcentaje = porcentaje.replace('.00', '');

    return porcentaje;
  }
}
