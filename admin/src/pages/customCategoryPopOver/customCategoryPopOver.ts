import { Component } from '@angular/core';
import { NavParams, ViewController, Events } from 'ionic-angular';
import { StoreProvider } from '../../providers/store/store';
import { CustomCategory } from '../../models/customCategory';
import { UserProvider } from '../../providers/user/user';
import { CustomCategoryProvider } from '../../providers/customCategory/customCategory';
import Swal from 'sweetalert2'
import { ToastProvider } from '../../providers/toast/toast';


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
    this.category = this.navParams.get('category')
    this.events.subscribe("pinUnPin", value => {
      this.pinMenu = value;
    });

  }

  confirmDelete() {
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

  deleteCategory() {
    this.events.publish('CatDeleted');
    this.customCategoryProvider.remove(this.category.id).then(() => {
      this.toastProvider.show('¡Categoría eliminada!');
    });
  }
}
