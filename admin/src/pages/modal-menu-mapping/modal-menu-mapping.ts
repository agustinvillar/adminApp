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
import { RestoMenu } from '../../models/restoMenu';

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
  menuArray: Array<RestoMenu>;
  store: Store;
  menu: RestoMenu;
  hidden: Array<boolean> = [];
  addingTitle: string;


  constructor(public navCtrl: NavController, public navParams: NavParams,
    private categoryProvider: CategoryProvider, private customCategoryProvider: CustomCategoryProvider,
    private viewCtrl: ViewController, private itemProvider: ItemProvider,
    public storeProvider: StoreProvider, private dragulaService: DragulaService,
    private commonProvider: CommonCodeProvider) {
    this.store = this.storeProvider.getCurrent();
    this.menu = this.navParams.get('menu');
    this.menuArray = this.navParams.get('menuArray');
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
          if (!itemExists) cate.items.push(value.item);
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

  deleteSection(sect) {
    this.commonProvider.showConfirmationSwal('¿Seguro que desea eliminar la sección?',() => {
      this.menu.categories = this.menu.categories.filter(cat => {
        return cat.title != sect.title;
      })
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

  save() {
    this.storeProvider.updateRestoMenus(this.menuArray);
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

  selectCat($event) {
    this.items = [];
    this.itemProvider.findByCategory(this.selectedCat.id).subscribe(async items => {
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
    let findTitle = this.menu.categories.find(cat => {
      return cat.title == this.addingTitle;
    });
    if (findTitle) {
      this.commonProvider.showErrorMsg('El titulo de seccion ya existe')
    } else if (!this.addingTitle || this.addingTitle == "") {
      this.commonProvider.showErrorMsg('Debe ingresar un título')
    } else {
      this.menu.categories.push({
        title: this.addingTitle,
        items: []
      });
    }
  }


}
