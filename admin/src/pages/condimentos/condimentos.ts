import { Component } from '@angular/core';
import { CondimentosService } from '../../service/condimentos/condimentos.service';
import { StoreProvider } from '../../providers/store/store';
import { ModalController, NavParams } from 'ionic-angular';
import { CondimentoscreatePage } from './condimentosCreate/condimentoscreate';
import { NavController } from 'ionic-angular';
import { CondimentosviewPage } from './condimentosView/condimentosview';
import { PopoverController } from 'ionic-angular';
import { ToastController } from 'ionic-angular';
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
    private toastr: ToastController
  ) {
    this.getAll();
    this.idStore = this.storeProvider.getCurrent().id;
  }


  addCat() {
    this.nav.push(CondimentoscreatePage);
  }


  viewCat(Datos) {
    this.nav.push(CondimentosviewPage, { Datos: Datos });
  }
  getAll() {
    this.service.AllPage(this.idStore).then(data => {
      console.log(data)
      this.Datos = data;
    }).catch(error => {
      this.presentToastError();
    });
  }



  Eliminar(CondimentoId: string) {
    this.service.Delete(CondimentoId).then(data => {
      this.presentToastDelete();
      //  this.Datos = this.Datos.filter((object: IPersonas) => object.id !== pKey);
    }).catch(error => {
      this.presentToastError();
    });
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
