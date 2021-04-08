import { Component } from '@angular/core';
import { StoreProvider } from '../../providers/store/store';
import { ModalController, NavParams } from 'ionic-angular';
import { NavController } from 'ionic-angular';
import { PopoverController } from 'ionic-angular';
import { ToastController, LoadingController } from 'ionic-angular';
// import { CommonCodeProvider } from '../../providers/common-code/common-code';
import Swal from 'sweetalert2'
import { ICondimentos } from '../../service/condimentos/condimentos.interface';
import { MedidasService } from '../../service/medidas/medidas.service';
import { MedidascreatePage } from './medidasCreate/medidascreate';
import { MedidasviewPage } from './medidasView/medidasview';
import { IMedidas } from '../../service/medidas/medidas.interface';
export interface PeriodicElement {
  name: string;
  position: number;
  weight: number;
  symbol: string;
}



@Component({
  selector: 'page-medidas',
  templateUrl: 'medidas.html',
})

export class MedidasPage {

  Datos: any;
  idStore: any
  constructor(
    public modalCtrl: ModalController,
    private service: MedidasService,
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
    this.nav.push(MedidascreatePage);
  }


  viewCat(Datos: any) {
    this.nav.push(MedidasviewPage, { Datos: Datos });
  }

  getAll() {
    this.service.AllPage(this.idStore).then(data => {
      this.Datos = data;
      console.log(this.Datos)
    }).catch(error => {
      this.presentToastError();
    });
  }


  // eliminar
  Eliminar(MedidaId: string) {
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
      this.service.Delete(MedidaId).then(data => {
        this.Datos = this.Datos.filter((object: IMedidas) => object.MedidaId !== MedidaId);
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


  // Eliminar(CondimentoId: string) {
  //   this.commonProvider.showErrorMsg('Seguro desea eliminar');
  //   this.service.Delete(CondimentoId).then(data => {
  //     this.presentToastDelete();
  //     //  this.Datos = this.Datos.filter((object: IPersonas) => object.id !== pKey);
  //   }).catch(error => {
  //     this.presentToastError();
  //   });
  // }




  presentToastDelete() {
    let toast = this.toastr.create({
      message: 'Medida Eliminada Exitosamente',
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
      message: 'Error en Medidas',
      duration: 3000,
      position: 'top'
    });

    toast.onDidDismiss(() => {
      console.log('Dismissed toast');
    });

    toast.present();
  }

}
