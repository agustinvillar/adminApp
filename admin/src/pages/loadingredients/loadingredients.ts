import { Component } from '@angular/core';
import { IonicPage, ModalController, NavController, PopoverController, ToastController } from 'ionic-angular';
import Swal from 'sweetalert2';
import { ADMIN_PAGES } from '../../providers/pages';
import { StoreProvider } from '../../providers/store/store';
import { ILoadIngredients } from '../../service/LoadIngredients/loadingredients.interface';
import { LoadIngredientsService } from '../../service/LoadIngredients/loadingredients.service';

export interface PeriodicElement {
  name: string;
  position: number;
  weight: number;
  symbol: string;
}

@IonicPage()
@Component({
  selector: 'page-loadingredients',
  templateUrl: 'loadingredients.html',
})

export class LoadingredientsPage {

  Datos: any;
  idStore: any
  constructor(
    public modalCtrl: ModalController,
    private service: LoadIngredientsService,
    public storeProvider: StoreProvider,
    public nav: NavController,
    public popoverCtrl: PopoverController,
    private toastr: ToastController
  ) {
    this.idStore = this.storeProvider.getCurrent().id;
    this.getAll();
  }

  addCat() {
    this.nav.push(ADMIN_PAGES.LOAD_INGREDIENTS_CREATE);
  }

  viewCat(Datos: any) {
    this.nav.push(ADMIN_PAGES.LOAD_INGREDIENTS_VIEW, { Datos: Datos });
  }

  getAll() {
    this.service.AllPage(this.idStore).then(data => {
      this.Datos = data;
    }).catch(error => {
      this.presentToast('Error en Condimentos');
    });
  }

  Eliminar(CargaCondimentoId: string) {
    Swal({
      title: 'Eliminar',
      html: '¿Está seguro de que desea eliminar la compra de condimentos?' +
        '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsAccept" type="button" role="button"" class="customSwalBtnGreen">' + 'Aceptar' + '</button>' +
        '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsCancel" type="button" role="button"" class="customSwalBtnRed">' + 'Cancelar' + '</button>',
      showConfirmButton: false
    });
    let btn = document.getElementById('btnGiveOptionsAccept');
    btn.addEventListener('click', () => {
      Swal.close();
      this.service.Delete(CargaCondimentoId).then(data => {
        this.Datos = this.Datos.filter((object: ILoadIngredients) => object.CargaCondimentoId !== CargaCondimentoId);
        this.presentToast('Condimento Eliminado Exitosamente');
      }).catch(error => {
        this.presentToast('Error en Condimentos');
      });
    })
    let btn2 = document.getElementById('btnGiveOptionsCancel');
    btn2.addEventListener('click', () => {
      Swal.close();
    })
  }

  Confirmar(CargaCondimentoId: string) {
    Swal({
      title: 'Confirmar',
      html: '¿Está seguro de que desea confirmar la compra?' +
        '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsAccept" type="button" role="button"" class="customSwalBtnGreen">' + 'Aceptar' + '</button>' +
        '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsCancel" type="button" role="button"" class="customSwalBtnRed">' + 'Cancelar' + '</button>',
      showConfirmButton: false
    });
    let btn = document.getElementById('btnGiveOptionsAccept');
    btn.addEventListener('click', () => {
      Swal.close();
      this.service.ConfirmarCarga(CargaCondimentoId).then(data => {
        this.Datos = this.Datos.map((object: any) => {
          if (object.CargaCondimentoId === CargaCondimentoId) {
            return object = data;
          } else {
            return object;
          }
        });
        this.presentToast('Proceso Exitoso');
      }).catch(error => {
        this.presentToast('Error en Condimentos');
      });
    })
    let btn2 = document.getElementById('btnGiveOptionsCancel');
    btn2.addEventListener('click', () => {
      Swal.close();
    })
  }

  presentToast(text: string) {
    let toast = this.toastr.create({
      message: text,
      duration: 3000,
      position: 'top'
    });
    toast.onDidDismiss(() => {});
    toast.present();
  }

}
