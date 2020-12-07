import { Component } from '@angular/core';
import { IonicPage, NavController, NavParams, ViewController } from 'ionic-angular';
import { NewCategory } from '../../models/newCategory';
import { Subscription } from 'rxjs';
import { CategoryProvider } from '../../providers/category/category';
import { CustomCategoryProvider } from '../../providers/customCategory/customCategory';
import { ItemProvider } from '../../providers/item/item';
import { StoreProvider } from '../../providers/store/store';
import { Store } from '../../models/store';
import { DragulaService } from 'ng2-dragula';
import { Item } from '../../models/item';
import { CommonCodeProvider } from '../../providers/common-code/common-code';
import { PreLoadedMenu } from '../../models/PreLoadedMenu';
import { CustomCategory } from '../../models/customCategory';
import { LoadingProvider } from '../../providers/loading/loading';
import { Events } from 'ionic-angular';
import Swal from 'sweetalert2';
import { GeneralProvider } from '../../providers/API/general/general';
import { MSG_MENU_MISSING_ITEMS } from '../../providers/errors';
/**
 * Generated class for the ModalMenuMappingPage page.
 *
 * See https://ionicframework.com/docs/components/#navigation for more info on
 * Ionic pages and navigation.
 */
@Component({
  selector: 'page-modal-menu-mapping',
  templateUrl: 'modal-menu-mapping.html',
})
export class ModalMenuMappingPage {
  totalCategories: Array<NewCategory>;
  subscription: Subscription;
  selectedCat: any;
  items: any = [];
  menuArray: Array<PreLoadedMenu>;
  store: Store;
  menu: PreLoadedMenu;
  hidden: Array<boolean> = [];
  addingTitle: string;
  customCategories: Array<CustomCategory>;
  selectedCustomCat: any;
  changesSaved: boolean = false;
  itemSubscription: Subscription;


  constructor(public navCtrl: NavController, public navParams: NavParams,
    private categoryProvider: CategoryProvider, private customCategoryProvider: CustomCategoryProvider,
    private viewCtrl: ViewController, private itemProvider: ItemProvider,
    public storeProvider: StoreProvider, private dragulaService: DragulaService,
    private commonProvider: CommonCodeProvider, private loadingProvider: LoadingProvider,
    private generalProvider: GeneralProvider) {
    this.store = this.storeProvider.getCurrent();
    this.menu = this.navParams.get('menu');
    this.menuArray = this.navParams.get('menuArray');
    this.customCategoryProvider.getAllCustomCategories().then(allcustom => {
      let aux: any = allcustom;
      this.customCategories = aux;
      this.customCategories.sort(function(a, b) {
        if (a.name > b.name) {
          return 1;
        }
        if (a.name < b.name) {
          return -1;
        }
        return 0;
      });
      this.validateMenuData();
    });
    this.totalCategories = this.store.categoryStore;
    this.totalCategories.sort(function(a, b) {
      if (a.name > b.name) {
        return 1;
      }
      if (a.name < b.name) {
        return -1;
      }
      return 0;
    });
    this.dragulaService.destroy("menuDrag");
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
      if (value.name == "menuSecDrag") {
        this.menu.categories = value.sourceModel;
      } else {
        let cate = this.menu.categories[value.target.id]
        if (value.source.id == 'right') {
          let itemExists = cate.items.find(it => {
            return it.id == value.item.id;
          })
          if (!itemExists) cate.items.push({ id: value.item.id, name: value.item.name });
        }
      }
    });

    this.destroySecDrag();
    this.createSecDrag();
  }

  dragging(j) {
    for (let i in this.menu.categories) {
      this.hidden[i] = true;
    }
  }

  showContent(j) {
    this.hidden[j] = !this.hidden[j];
  }

  validateMenu() {

  }

  deleteSection(sect) {
    this.commonProvider.showConfirmationSwal('¿Seguro que desea eliminar la sección?', () => {
      this.menu.categories = this.menu.categories.filter(cat => {
        return cat.catId != sect.catId;
      });
    });
  }

  deleteItem(sect, item) {
    sect.items = sect.items.filter(it => {
      return it.id != item.id;
    })
  }

  destroySecDrag() {
    this.dragulaService.destroy("menuSecDrag");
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
    cate.items.sort(function(a, b) {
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

  ionViewDidLoad() {

  }
  ionViewDidLeave() {
    if (this.subscription) this.subscription.unsubscribe();
  }

  dismiss() {
    this.viewCtrl.dismiss();
  }

  save() {
    this.loadingProvider.present('guardando cambios');
    this.commonProvider.showConfirmationSwal('Desea guardar los cambios?', () => {
      this.menu.dateModified = this.generalProvider.getCalculatedTime().format('YYYY-MM-DD HH:mm');
      this.storeProvider.updatePreLoadedMenus(this.menuArray).then(res => {
        this.loadingProvider.dismiss();
        this.changesSaved = true;
        this.viewCtrl.dismiss();
      })
    })
  }

  async ionViewCanLeave() {
    let resolveLeaving;
    if (!this.changesSaved) {
      const canLeave = new Promise<Boolean>(resolve => resolveLeaving = resolve);
      Swal({
        title: 'Desea salir sin guardar los cambios?',
        type: 'question',
        html: '<br><br><div class="swalButtonContainer"><button id="btnCashConfirmationCancel" type="button" role="button"" class="customSwalBtnRed">' + 'Cancelar' + '</button>' +
          '<button id="btnCashConfirmationOk" type="button" role="button" class="customSwalBtnGreen" >' + 'Proseguir' + '</button><br></div>',
        showCancelButton: false,
        allowOutsideClick: false,
        showConfirmButton: false,
      });
      let btn = document.getElementById("btnCashConfirmationOk");
      btn.addEventListener("click", (e: Event) => {
        Swal.close();
        resolveLeaving(true);
      });
      let btn2 = document.getElementById("btnCashConfirmationCancel");
      btn2.addEventListener("click", (e: Event) => {
        Swal.close();
        resolveLeaving(false)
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
    this.itemSubscription = this.itemProvider.findByCategory(this.selectedCat.id).subscribe(async items => {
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
      this.commonProvider.showErrorMsg('Seleccione una categoría')
    } else {
      let existsAlready = this.menu.categories.find(cat => {
        return cat.catId == this.selectedCustomCat.id;
      })
      if (existsAlready) {
        this.commonProvider.showErrorMsg('La categoría ya existe')
      } else {
        this.menu.categories.push({
          catId: this.selectedCustomCat.id,
          items: []
        });
        this.validateMenuData();
      }
    }
  }

  validateMenuData() {
    let found;
    let cleanCateogries = [];
    let missingItems = false;
    this.loadingProvider.present('cargando carta...');
    this.itemProvider.findByStoreOnce(this.store.id).then(res=>{
      let items:any = res;
      if (this.menu.categories && this.totalCategories) {
        for (let cat of this.menu.categories) {
          found = false;
          this.totalCategories.forEach(cus => {
            if (cus.id == cat.catId) {
              found = true;
              cat.catName = cus.name;
            }
          })
          if (found) {
            let result = this.cleanDeletedItems(cat, items);
            cat = result.cat;
            if(!missingItems) missingItems = result.missingItems;
            cleanCateogries.push(cat);
          }else{
            missingItems = true;
          }
        }
      }
      this.menu.categories = cleanCateogries;
      if(missingItems){
        this.commonProvider.showErrorMsg(MSG_MENU_MISSING_ITEMS);
        this.storeProvider.updatePreLoadedMenus(this.menuArray).then(res => {
          this.loadingProvider.dismiss();
        });
      }else{
        this.loadingProvider.dismiss();
      }
    });
  }

  cleanDeletedItems(cat, items) {
    let found;
    let cleanItems = [];
    let missingItems = false;
    for (let it of cat.items) {
      found = items.find(i => {
        return i.id == it.id;
      })
      if (found) {
        it.name = found.name;
        cleanItems.push(it);
      }else{
        missingItems = true;
      }
    }
    cat.items = cleanItems;
    return {cat:cat, missingItems:missingItems};
  }

}
