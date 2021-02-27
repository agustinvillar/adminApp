import { Component } from '@angular/core';
import { StoreProvider } from '../../providers/store/store';
import { ModalController, NavParams } from 'ionic-angular';
import { NavController } from 'ionic-angular';
import { PopoverController } from 'ionic-angular';
import { ToastController } from 'ionic-angular';
import { CargaCondimentosService } from '../../service/cargacondimentos/cargacondimentos.service';
import { CargaCondimentoscreatePage } from './cargacondimentosCreate/cargacondimentoscreate';
import { CargaCondimentosviewPage } from './cargacondimentosView/cargacondimentosview';
export interface PeriodicElement {
    name: string;
    position: number;
    weight: number;
    symbol: string;
}



@Component({
    selector: 'page-cargacondimentos',
    templateUrl: 'cargacondimentos.html',
})

export class CargaCondimentosPage {

    Datos: any;
    idStore: any
    constructor(
        public modalCtrl: ModalController,
        private service: CargaCondimentosService,
        public storeProvider: StoreProvider,
        public nav: NavController,
        public popoverCtrl: PopoverController,
        private toastr: ToastController
    ) {
        this.idStore = this.storeProvider.getCurrent().id;
        this.getAll();
    }


    addCat() {
        this.nav.push(CargaCondimentoscreatePage);
    }


    viewCat(Datos: any) {
        this.nav.push(CargaCondimentosviewPage, { Datos: Datos });
    }

    getAll() {
        this.service.AllPage(this.idStore).then(data => {
            console.log("getall carga", data)
            this.Datos = data;
        }).catch(error => {
            this.presentToastError();
        });
    }



    Eliminar(CargaCondimentoId: string) {
        this.service.Delete(CargaCondimentoId).then(data => {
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
