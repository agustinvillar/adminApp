import { Component } from '@angular/core';
import { NavParams, ViewController, Events, LoadingController, AlertController } from 'ionic-angular';
import { StoreProvider } from '../../providers/store/store';
import { UserProvider } from '../../providers/user/user';
import { ItemProvider } from '../../providers/item/item';
import { CategoryProvider } from '../../providers/category/category';
import moment from 'moment';
import { LogProvider } from '../../providers/log/log';
import { GeneralProvider } from '../../providers/API/general/general';
import Swal from 'sweetalert2';
import { NewCategory } from '../../models/newCategory';
import { NewCategoryProvider } from '../../providers/newCategory/newCategory';
import { CustomCategoryProvider } from '../../providers/customCategory/customCategory';
import { Subscription } from 'rxjs';
import swal from 'sweetalert2';
import { CategoryStore } from '../../models/categoryStore';
/**
 * Generated class for the CategoryPopOverPage page.
 *
 * See https://ionicframework.com/docs/components/#navigation for more info on
 * Ionic pages and navigation.
 */

@Component({
  selector: 'page-category-pop-over',
  templateUrl: 'category-pop-over.html',
})
export class CategoryPopOverPage {
  category: any;
  store: any;
  pinMenu: boolean;
  selectedCat: any;
  totalCategories: Array<NewCategory>;
  myCategoriesTitle = 'Mis categorías';
  menooCategoriesTitle = 'Categorías Menoo';
  catsSub: Subscription;
  categoryStore: CategoryStore;
  isSuper: boolean;

  constructor(
    public navParams: NavParams, public viewCtrl: ViewController, public loadingCtrl: LoadingController,
    public storeProvider: StoreProvider, public events: Events, public userProvider: UserProvider,
    public itemProvider: ItemProvider, public categoryProvider: CategoryProvider,
    public logProvider: LogProvider, public generalProvider: GeneralProvider, public newCategoryProvider: NewCategoryProvider,
    public alertCtrl: AlertController, public customCategoryProvider: CustomCategoryProvider) {
    this.pinMenu = this.userProvider.getPinUnPin();
    this.category = this.navParams.get('category');
    this.store = this.navParams.get('store');
    this.events.subscribe("pinUnPin", value => {
      this.pinMenu = value;
    });
    this.setAvailableCategories();
    userProvider.authenticated.subscribe(user => {
      this.isSuper = user.isSuperUser;
    })
  }

  deleteCategory() {
    const alert = this.alertCtrl.create({
      title: 'Atención!',
      subTitle: `Borrar categoría ${this.category.name}`,
      message: 'Para confirmar el borrado, escriba el nombre de la categoría.',
      inputs: [{ type: 'text', placeholder: ' nombre', name: 'category' }],
      buttons: [{
        text: 'Borrar', handler: e => {
          if (e.category.trim() === this.category.name.trim()) {
            let loader = this.loadingCtrl.create({
              content: 'Borrando categoría ...',
            });
            loader.present();
            this.storeProvider.removeCategory(this.category).then(() => {
              this.logProvider.addError({
                newStore: this.storeProvider.getCurrent(),
                categoryRemoved: this.category,
                storeId: this.storeProvider.getCurrent().id,
                userMail: this.userProvider.getCurrentUser().email,
                timeStamp: new Date(),
                page: 'category-pop-over deletecategory',
                time: moment().format('YYYY-MM-DD HH:mm'),
              });
              this.itemProvider.removeByCategory(this.category.categoryId ? this.category.categoryId : this.category.id);
              this.itemProvider.removeCategoryPending(this.category.categoryId ? this.category.categoryId : this.category.id);
              this.categoryProvider.deleteStoreInCategory(this.category.categoryId ? this.category.categoryId : this.category.id);
              loader.dismiss();
            });
            this.viewCtrl.dismiss();
          } else {
            this.showErrorMsg('Nombres no coinciden');
          }
        }
      },
      {
        text: 'Cancelar',
        role: 'cancel',
        handler: () => { }
      }]
    });
    alert.present();
  }

  showErrorMsg(error: string) {
    Swal({
      type: 'error',
      title: 'Error',
      html: error +
        '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsAccept" type="button" role="button"" class="customSwalBtnRed">' + 'Aceptar' + '</button>',
      showCancelButton: false,
      showConfirmButton: false,
    });
    let btn = document.getElementById("btnGiveOptionsAccept");
    btn.addEventListener("click", () => {
      Swal.close();
    });
  }

  deactivate(){
    this.storeProvider.updateActive(this.category, false);
    this.viewCtrl.dismiss();
  }

  activate(){
    this.storeProvider.updateActive(this.category, true);
    this.viewCtrl.dismiss();
  }

  moveItems(event) {
    if(event && event.component && event.component.value && this.selectedCat){
      if(this.category.id != this.selectedCat.id) {
        swal({
          type: 'question',
          title: '¿Seguro quiere mover todos los items de la categoría ' + this.category.name + ' a la categoría ' + this.selectedCat.name + '?',
          html: 
          '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsAccept" type="button" role="button"" class="customSwalBtnGreen">' + 'Aceptar' + '</button>' +
          '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsCancell" type="button" role="button"" class="customSwalBtnRed">' + 'Cancelar' + '</button>',
          showCancelButton: false,
          showConfirmButton: false,
        });
        let btn = document.getElementById("btnGiveOptionsAccept");
        btn.addEventListener("click", () => {
          let sub = this.itemProvider.findByCategory(this.category.id).subscribe(items => {
            sub.unsubscribe();
            if(items && items.length > 0){
              let categoryStoreToRemove = new CategoryStore();
              categoryStoreToRemove.id = this.category.id;
              this.storeProvider.removeCategory(categoryStoreToRemove).then(()=>{
                this.setCategoryValues();
                this.storeProvider.updateCategoryStore(this.categoryStore).then(()=>{
                  items.forEach(item => {
                    this.updateItemCategory(item);
                    this.itemProvider.updateWithoutTime(item.id, item).then(()=>{
                      swal.close();
                      this.viewCtrl.dismiss();
                    });
                  });
                });
              });
            }
          });
        });
        let btn1 = document.getElementById("btnGiveOptionsCancell");
        btn1.addEventListener("click", () => {
          swal.close();
          this.viewCtrl.dismiss();
        });
      } else {
        Swal({
          type: 'error',
          title: 'Error',
          html: 'La categoría de origen no puede ser igual que la de destino.' +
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
  }

  setAvailableCategories() {
    this.newCategoryProvider.getAll().then(res => {
      let aux: any = res;
      let systemCategories = aux;
      this.catsSub = this.customCategoryProvider.all().subscribe(cats => {
        if (cats.length === 0) {
          this.totalCategories = systemCategories;
        } else {
          let customCategories: any = cats;
          customCategories.map(customCat => {
            customCat.group = this.myCategoriesTitle;
            customCat.customCategory = true;
          });
          systemCategories.map(systemCat => {
            systemCat.group = this.menooCategoriesTitle;
          });
          this.totalCategories = [...customCategories, ...systemCategories];
        }
      });
    });
  }

  ngOnDestroy() {
    if (this.catsSub) { this.catsSub.unsubscribe(); }
  }

  updateItemCategory(item) {
    item.category = this.selectedCat.name;
    item.categoryFilters[0].id = this.selectedCat.id;
    item.categoryFilters[0].name = this.selectedCat.name;
    item.categoryFilters[0].fileName = this.selectedCat.photo;
    item.categoryFilters[0].categoryId = this.selectedCat.id;
    item.categoryFilters[0].group = this.selectedCat.group;
    item.categoryId = this.selectedCat.id;
  }

  setCategoryValues() {
    let catAux: any = this.selectedCat;
    this.categoryStore = catAux;
    this.categoryStore.categoryId = catAux.id;
    this.categoryStore.id = catAux.id;
    let items = this.itemProvider.getAllItems().filter(it => {
      return it.categoryId == catAux.id;
    })
    this.categoryStore.itemCount = items.length;
    if(this.category.itemCount) this.categoryStore.itemCount += Number(this.category.itemCount);
    if (catAux.group && catAux.group === this.myCategoriesTitle) { this.categoryStore.customCategory = true; }
  }
}
