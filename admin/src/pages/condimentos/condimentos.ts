import { Component } from '@angular/core';
import { CondimentosService } from '../../service/condimentos/condimentos.service';
import { StoreProvider } from '../../providers/store/store';
import { ModalController, NavParams } from 'ionic-angular';
import { CondimentoscreatePage } from './condimentosCreate/condimentoscreate';
import { NavController } from 'ionic-angular';
import { CondimentosviewPage } from './condimentosView/condimentosview';
import { PopoverController } from 'ionic-angular';
import { ToastController, LoadingController } from 'ionic-angular';
// import { CommonCodeProvider } from '../../providers/common-code/common-code';
import Swal from 'sweetalert2'
import { ICondimentos } from '../../service/condimentos/condimentos.interface';
export interface PeriodicElement {
  name: string;
  position: number;
  weight: number;
  symbol: string;
}



@Component({
  selector: 'page-condimentos',
  templateUrl: 'condimentos.html',
})

export class CondimentosPage {

  Datos: any;
  idStore: any
  constructor(
    public modalCtrl: ModalController,
    private service: CondimentosService,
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
    this.nav.push(CondimentoscreatePage);
  }


  viewCat(Datos: any) {
    this.nav.push(CondimentosviewPage, { Datos: Datos });
  }

  getAll() {
    this.service.AllPage(this.idStore).then(data => {
      this.Datos = data;
    }).catch(error => {
      this.presentToastError();
    });
  }


  // eliminar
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
        this.Datos = this.Datos.filter((object: ICondimentos) => object.CondimentoId !== CondimentoId);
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
