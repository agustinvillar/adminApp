import { Component } from '@angular/core';
import { StoreProvider } from '../../providers/store/store';
import { ModalController } from 'ionic-angular';
import { NavController } from 'ionic-angular';
import { PopoverController } from 'ionic-angular';
import { ToastController } from 'ionic-angular';
import { ProductosCondimentoscreatePage } from './productoscondimentosCreate/productoscondimentosCreate';
import { ProductosCondimentosService } from '../../service/productoscondimentos/productoscondimentos.service';
import Swal from 'sweetalert2'
import { IProductosCondimentos } from '../../service/productoscondimentos/productoscondimentos.interface';
import { ProductosCategoriasviewPage } from './productoscategoriasView/productoscategoriasView';

export interface PeriodicElement {
    name: string;
    position: number;
    weight: number;
    symbol: string;
}

@Component({
    selector: 'page-ProductosCondimentos',
    templateUrl: 'ProductosCondimentos.html',
})

export class ProductosCondimentosPage {

    Datos: any;
    idStore: any
    constructor(
        public modalCtrl: ModalController,
        private serviceProdCate: ProductosCondimentosService,
        public storeProvider: StoreProvider,
        public nav: NavController,
        public popoverCtrl: PopoverController,
        private toastr: ToastController
    ) {
        this.idStore = this.storeProvider.getCurrent().id;
        this.getAll();
    }


    addCat() {
        this.nav.push(ProductosCondimentoscreatePage);
    }


    viewCat(Datos: any) {
        this.nav.push(ProductosCategoriasviewPage, { Datos: Datos });
    }

    getAll() {
        this.serviceProdCate.AllPage(this.idStore).then(data => {
            console.log(data)
            this.Datos = data;
        }).catch(error => {
            this.presentToastError();
        });
    }



    // eliminar
    Eliminar(ProductoCategoriaId: string) {
        Swal({
            title: 'Eliminar',
            html: '¿Está seguro de que desea eliminar el Producto Categoria?' +
                '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsAccept" type="button" role="button"" class="customSwalBtnGreen">' + 'Aceptar' + '</button>' +
                '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsCancel" type="button" role="button"" class="customSwalBtnRed">' + 'Cancelar' + '</button>',
            showConfirmButton: false
        });
        let btn = document.getElementById('btnGiveOptionsAccept');
        btn.addEventListener('click', () => {
            Swal.close();
            this.serviceProdCate.Delete(ProductoCategoriaId).then(data => {
                this.Datos = this.Datos.filter((object: IProductosCondimentos) => object.ProductoCategoriaId !== ProductoCategoriaId);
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
