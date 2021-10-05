import { Component } from '@angular/core';
import { IonicPage, LoadingController, ModalController, NavController, PopoverController, ToastController } from 'ionic-angular';
// import { CommonCodeProvider } from '../../providers/common-code/common-code';
import Swal from 'sweetalert2';
import { ADMIN_PAGES } from '../../providers/pages';
import { StoreProvider } from '../../providers/store/store';
import { IForms } from '../../service/forms/forms.interface';
import { FormsService } from '../../service/forms/forms.service';
export interface PeriodicElement {
  name: string;
  position: number;
  weight: number;
  symbol: string;
}


@IonicPage()
@Component({
  selector: 'page-forms',
  templateUrl: 'forms.html',
})

export class FormsPage {
  Datos: any;
  idStore: any
  constructor(
    public modalCtrl: ModalController,
    private service: FormsService,
    public storeProvider: StoreProvider,
    public nav: NavController,
    public popoverCtrl: PopoverController,
    private toastr: ToastController,
    public loadingCtrl: LoadingController,
    // public commonProvider: CommonCodeProvider
  ) {
    this.idStore = this.storeProvider.getCurrent().id;
    this.getAll();
  }



  addCat() {
   this.nav.push(ADMIN_PAGES.FORMS_PAGE_CREATE);
  }


  viewCat(Datos: any) {
    this.nav.push(ADMIN_PAGES.FORMS_PAGE_VIEW, { Datos: Datos });
  }

  getAll() {
    this.service.AllPage(this.idStore).then(data => {
      this.Datos = data;
    }).catch(error => {
      this.presentToastError();
    });
  }


  // eliminar
  Eliminar(FormaVentaId: string) {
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
      this.service.Delete(FormaVentaId).then(data => {
        this.Datos = this.Datos.filter((object: IForms) => object.FormaVentaId !== FormaVentaId);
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
      message: 'Configuración de Compras Eliminado Exitosamente',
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
      message: 'Error en Configuración de Compras',
      duration: 3000,
      position: 'top'
    });

    toast.onDidDismiss(() => {
      console.log('Dismissed toast');
    });

    toast.present();
  }

}
