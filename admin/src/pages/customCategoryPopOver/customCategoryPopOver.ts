import { Component } from '@angular/core';
import { NavParams, ViewController, Events } from 'ionic-angular';
import { StoreProvider } from '../../providers/store/store';
import { CustomCategory } from '../../models/customCategory';
import { UserProvider } from '../../providers/user/user';
import { CustomCategoryProvider } from '../../providers/customCategory/customCategory';
import Swal from 'sweetalert2'
import { ToastProvider } from '../../providers/toast/toast';
import { CategoryStore } from '../../models/categoryStore';


@Component({
  selector: 'page-customCategoryPopOver',
  templateUrl: 'customCategoryPopOver.html',
})
export class CustomCategoryPopOverPage {
  categories: Array<CustomCategory>;
  category: any;
  pinMenu: boolean;

  constructor(public navParams: NavParams, public viewCtrl: ViewController,
    public storeProvider: StoreProvider, public events: Events, public userProvider:UserProvider,
    public customCategoryProvider: CustomCategoryProvider, public toastProvider: ToastProvider) {
      this.pinMenu = this.userProvider.getPinUnPin();
    this.category = this.navParams.get('category');
    this.events.subscribe("pinUnPin", value => {
      this.pinMenu = value;
    });

  }

  confirmDelete() {
    this.events.publish('CatDeleted');
    if(!this.hasItems()){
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
          allowOutsideClick: false,
          showConfirmButton: false,
      });
      let btn = document.getElementById("btnGiveOptionsAccept");
      btn.addEventListener("click", (e: Event) => {
        this.deleteCategory();
        Swal.close();
      });
      let btn2 = document.getElementById("btnGiveOptionsCancel");
      btn2.addEventListener("click", (e: Event) => {
        Swal.close();
      });
    }
  }

  deleteCategory() {
    this.customCategoryProvider.remove(this.category.id).then(() => {
      this.toastProvider.show('¡Categoría eliminada!');
    });
  }

  hasItems() {
    let categoryStore: CategoryStore = this.storeProvider.getCustomCategoryById(this.category.id);
    if (categoryStore && categoryStore.itemCount > 0) {
      this.alert('La categoría no puede ser eliminada ya que tiene platos asignados.');
      return true;
    }
    return false;
  }

  alert(msg) {
    Swal({
      type: 'info',
      title: 'Alerta',
      html: msg + '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsAccept" type="button" role="button"" class="customSwalBtnRed">' + 'Aceptar' + '</button>',
      showCancelButton: false,
      showConfirmButton: false
    });
    let btn = document.getElementById("btnGiveOptionsAccept");
    btn.addEventListener("click", () => {
      Swal.close();
    });
  }
}
