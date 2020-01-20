import { Component } from '@angular/core';
import { MenuController, Events, NavController, ActionSheetController } from 'ionic-angular';
import { UserProvider } from '../../providers/user/user';
import { CustomCategory } from '../../models/customCategory';
import { CustomCategoryProvider } from '../../providers/customCategory/customCategory';
import { ToastProvider } from '../../providers/toast/toast';
import { CategoryAdminPage } from '../categoryAdmin/categoryAdmin';
import { Subscription } from 'rxjs';
import Swal from 'sweetalert2';


@Component({
  selector: 'page-categories-admin',
  templateUrl: 'categoriesAdmin.html',
})
export class CategoriesAdminPage {
  pinMenu: boolean;
  customCategories: Array<CustomCategory>;
  catsSub: Subscription;

  constructor(public userProvider:UserProvider, public menu: MenuController, 
    public customCategoryProvider: CustomCategoryProvider, public toastProvider: ToastProvider,
    public nav: NavController, public actionSheetCtrl: ActionSheetController, public events: Events) {
    this.pinMenu = this.userProvider.getPinUnPin();
    this.events.subscribe("pinUnPin", value => {
      this.pinMenu = value;
    });  
    this.catsSub = this.customCategoryProvider.all().subscribe(cats => {
      this.customCategories = cats;
    });
  }

  viewCat(customCategory) {
    this.nav.push(CategoryAdminPage, { customCategory: customCategory });
  }
  addCat() {
    this.nav.push(CategoryAdminPage);
  }

  deleteCategory(customCategory) {
    this.customCategoryProvider.remove(customCategory.id).then(() => {
      this.toastProvider.show('¡Categoría eliminada!');
    });
  }
  
  showOptions(customCategory) {
    let actionSheet = this.actionSheetCtrl.create({
      title: 'Acciones',
      buttons: [
        {
          text: 'Eliminar',
          role: 'destructive',
          handler: () => {
            this.confirmDelete(customCategory);            
          }
        }, {
          text: 'Cancelar',
          role: 'cancel'
        }
      ]
    });
    actionSheet.present();
  }

  confirmDelete(customCategory) {
    let msg = '¿Está seguro que desea eliminar? Esta acción es irreversible.';
    Swal({
      type: 'warning',
        title: '¡Atención!',
        html: '<div class="swalButtonContainer">'
          + '<h6>' + msg + '</h6>'
          + '<button id="btnGiveOptionsAccept" type="button" role="button"" class="customSwalBtnRed">'
          + 'Confirmar' + '</button>'
          + '<button id="btnGiveOptionsCancel" type="button" role="button"" class="customSwalBtnGreen">'
          + 'Cancelar' + '</button>'
          + '</div>'
        ,
        showCancelButton: false,
        showConfirmButton: false,
    });
    let btn = document.getElementById("btnGiveOptionsAccept");
    btn.addEventListener("click", (e: Event) => {
      this.deleteCategory(customCategory);
      Swal.close();
    });
    let btn2 = document.getElementById("btnGiveOptionsCancel");
    btn2.addEventListener("click", (e: Event) => {
      Swal.close();
    });
  }

  openMenu() {
    this.menu.open();
  }

  ngOnDestroy() {
    this.catsSub.unsubscribe();
  }
}
