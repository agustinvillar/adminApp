import { Component } from '@angular/core';
import {
  IonicPage,
  LoadingController,
  ModalController,
  NavController,
  PopoverController,
  ToastController
} from 'ionic-angular';
import Swal from 'sweetalert2';
import { ADMIN_PAGES } from '../../providers/pages';
import { StoreProvider } from '../../providers/store/store';
import { IIngredients } from '../../service/ingredients/ingredients.interface';
import { IngredientsService } from '../../service/ingredients/ingredients.service';

export interface PeriodicElement {
  name: string;
  position: number;
  weight: number;
  symbol: string;
}

@IonicPage()
@Component({
  selector: 'page-ingredients',
  templateUrl: 'ingredients.html',
})

export class IngredientsPage {

  Data: any;
  idStore: any
  NameLabel = 'Nombre';
  DescriptionLabel = 'Descripción';
  CreateDateLabel = 'Creación';
  ActionsLabel = 'Acciones';

  constructor(
    public modalCtrl: ModalController,
    private service: IngredientsService,
    public storeProvider: StoreProvider,
    public nav: NavController,
    public popoverCtrl: PopoverController,
    private toastr: ToastController,
    public loadingCtrl: LoadingController
  ) {
    this.idStore = this.storeProvider.getCurrent().id;
    this.getAll();
  }


  addCat() {
    this.nav.push(ADMIN_PAGES.INGREDIENTES_PAGE_CREATE);
  }


  viewCat(Data: any) {
    this.nav.push(ADMIN_PAGES.INGREDIENTES_PAGE_VIEW, { Datos: Data });
  }

  getAll() {
    this.service.AllPage(this.idStore).then(data => {
      console.log("aa", data)
      this.Data = data;
    }).catch(error => {
      this.presentToastError();
    });
  }

  Eliminar(CondimentoId: string) {
    Swal({
      title: 'Eliminar',
      html: '¿Está seguro de que desea eliminar el condimento?' +
        '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsAccept" type="button" role="button"" class="customSwalBtnGreen">' + 'Aceptar' + '</button>' +
        '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsCancel" type="button" role="button"" class="customSwalBtnRed">' + 'Cancelar' + '</button>',
      showConfirmButton: false
    });
    let btn = document.getElementById('btnGiveOptionsAccept');
    btn.addEventListener('click', () => {
      Swal.close();
      this.service.Delete(CondimentoId).then(data => {
        this.Data = this.Data.filter((object: IIngredients) => object.CondimentoId !== CondimentoId);
        this.presentToastDelete();
      }).catch(error => {
        this.presentToastError();
      });
    })
    let btn2 = document.getElementById('btnGiveOptionsCancel');
    btn2.addEventListener('click', () => {
      Swal.close();
    })
  }

  presentToastDelete() {
    let toast = this.toastr.create({
      message: 'Condimento Eliminado Exitosamente',
      duration: 3000,
      position: 'top'
    });
    toast.onDidDismiss(() => {
      console.log('Dismissed toast');
    });
    toast.present();
  }

  presentToastError() {
    let toast = this.toastr.create({
      message: 'Error en Condimentos',
      duration: 3000,
      position: 'top'
    });

    toast.onDidDismiss(() => {
      console.log('Dismissed toast');
    });

    toast.present();
  }

}
