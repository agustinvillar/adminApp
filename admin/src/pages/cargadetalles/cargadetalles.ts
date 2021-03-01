import { Component } from '@angular/core';
import { CondimentosService } from '../../service/condimentos/condimentos.service';
import { StoreProvider } from '../../providers/store/store';
import { ModalController, NavParams } from 'ionic-angular';
import { NavController } from 'ionic-angular';
import { PopoverController } from 'ionic-angular';
import { ToastController } from 'ionic-angular';
import { CargaDetallescreatePage } from './cargadetallesCreate/cargadetallescreate';
import { CargaDetallesService } from '../../service/cargadetalles/cargadetalles.service';
export interface PeriodicElement {
    name: string;
    position: number;
    weight: number;
    symbol: string;
}

@Component({
    selector: 'page-cargadetalles',
    templateUrl: 'cargadetalles.html',
})

export class CargaDetallesPage {

    Datos: any;
    idStore: any
    constructor(
        public modalCtrl: ModalController,
        private service: CargaDetallesService,
        public storeProvider: StoreProvider,
        public nav: NavController,
        public popoverCtrl: PopoverController,
        private toastr: ToastController
    ) {
        this.idStore = this.storeProvider.getCurrent().id;
        this.getAll();
    }


    addCat() {
        this.nav.push(CargaDetallescreatePage);
    }


    // viewCat(Datos: any) {
    //     this.nav.push(CondimentosviewPage, { Datos: Datos });
    // }

    getAll() {
        this.service.AllPage(this.idStore).then(data => {
            this.Datos = data;
        }).catch(error => {
            this.presentToastError();
        });
    }



    // Eliminar(CondimentoId: string) {
    //     this.service.Delete(CondimentoId).then(data => {
    //         this.presentToastDelete();
    //         //  this.Datos = this.Datos.filter((object: IPersonas) => object.id !== pKey);
    //     }).catch(error => {
    //         this.presentToastError();
    //     });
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
