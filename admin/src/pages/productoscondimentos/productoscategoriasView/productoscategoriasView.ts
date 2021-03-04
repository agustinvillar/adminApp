import { Component } from '@angular/core';
import { NavParams } from 'ionic-angular';
import {
    FormGroup,
    FormBuilder
} from '@angular/forms';
import { ToastController } from 'ionic-angular';
import { ICargaCondimentos } from '../../../service/cargacondimentos/cargacondimentos.interface';
import { CargaCondimentosService } from '../../../service/cargacondimentos/cargacondimentos.service';
import { CargaDetallesService } from '../../../service/cargadetalles/cargadetalles.service';
import { CondimentosService } from '../../../service/condimentos/condimentos.service';
import { DetallecondimentoProductoService } from '../../../service/detallecondimentoproducto/detallecondimentoproducto.service';
import { StoreProvider } from '../../../providers/store/store';
import { ICargaDetallesForm } from '../../../service/cargadetalles/cargadetalles.interface';
import Swal from 'sweetalert2'
import { ProductosCondimentosService } from '../../../service/productoscondimentos/productoscondimentos.service';
import { ItemProvider } from "../../../providers/item/item";
import { IProductosCondimentos } from '../../../service/productoscondimentos/productoscondimentos.interface';
@Component({
    selector: 'page-productoscategoriasview',
    templateUrl: 'productoscategoriasview.html',
})

export class ProductosCategoriasviewPage {
    items: any;
    idStore: any
    mForma: FormGroup;
    submitted = false;
    mDetallesCondimentosProductosSelect: IProductosCondimentos;
    DatosDetalleProCond: any;
    DatosCondimentos: any;
    customExtrasTA: ICargaDetallesForm[];
    categoryStore: any;
    constructor(
        public navParams: NavParams,
        private formBuilder: FormBuilder,
        private service: CargaCondimentosService,
        private serviceDetalleCarga: CargaDetallesService,
        private serviceProductoCate: ProductosCondimentosService,
        private toastr: ToastController,
        private serviceCondimentos: CondimentosService,
        public storeProvider: StoreProvider,
        public itemProvider: ItemProvider,
        public servicedetcondproducto: DetallecondimentoProductoService
    ) {
        this.idStore = this.storeProvider.getCurrent().id;
        this.mForma = this.generarFormulario();
        this.CargaCondimentosById();
        this.checkCategories();
        this.getAllCondimentos();
        this.DatosDetalleProCond = [];
        this.customExtrasTA = [];

    }

    checkCategories() {
        this.categoryStore = this.storeProvider.getCategories();
        console.log('categorias', this.categoryStore)
    }

    productos(datos: any) {
        console.log('change productos', datos)
        this.itemProvider.findByCategory(datos).subscribe(async items => {
            this.items = items;
        });
    }
    get f() { return this.mForma.controls; }

    generarFormulario() {
        return this.formBuilder.group({
            IdProducto: [''],
            IdCategoria: [''],
            StoreIdAux: [''],
            Estado: ['Activo']
        });
    }


    CargaCondimentosById() {
        let detproconddiParam = this.navParams.get('Datos');
        this.serviceProductoCate.AllxIdProducCate(detproconddiParam.ProductoCategoriaId).then(data => {
            this.DatosDetalleProCond = data;
            console.log('uff', this.DatosDetalleProCond.DetalleCondimentoProductos)
            this.mForma.setValue({
                IdCategoria: this.DatosDetalleProCond.IdCategoria,
                IdProducto: this.DatosDetalleProCond.IdProducto,
                StoreIdAux: [''],
                Estado: ['Activo']
            });
        }).catch(error => {
            console.log('error aqui 1');
            this.presentToastError();
        });

    }


    onSubmit() {
        this.submitted = true;
        if (this.mForma.invalid) {
            return;
        } else {
            this.mDetallesCondimentosProductosSelect = this.mForma.value as IProductosCondimentos;
            this.actualizar();
        }
    }


    actualizar() {
        this.mDetallesCondimentosProductosSelect.StoreId = 26;
        const body = {
            //CargaCondimentoId: this.DatosDetalleProCond[0].CargaCondimento.CargaCondimentoId,
            // IdCategoria: this.mForma.value.Nombre,
            // IdProducto: this.mForma.value.Descripcion,
            // CreatedAt: "2021-03-03",
            // Estado: this.mDetallesCondimentosProductosSelect.Estado,
            // StoreIdAux: this.idStore, este tengo que consumir el aux para traerlo
            DetalleCondimentoProductos: this.DatosDetalleProCond.DetalleCondimentoProductos
        };
        this.serviceDetalleCarga.Update(body).then(data => {
            this.presentToast();
        }).catch(error => {
            this.presentToastError();
        });
    }

    getAllCondimentos() {
        this.serviceCondimentos.AllPage(this.idStore).then(data => {
            this.DatosCondimentos = data;
        }).catch(error => {
            this.presentToastError();
        });
    }

    presentToast() {
        let toast = this.toastr.create({
            message: 'Condimento Actualizado Exitosamente',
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
            message: 'Error en  Carga de Condimentos',
            duration: 3000,
            position: 'top'
        });

        toast.onDidDismiss(() => {
            console.log('Dismissed toast');
        });

        toast.present();
    }

    addOption() {
        let option = {
            CondimentoId: this.DatosDetalleProCond.DetalleCondimentoProductos[0].CondimentoId,
            Totalidad: 0,
            ProductoCategoriaId: this.DatosDetalleProCond.DetalleCondimentoProductos[0].ProductoCategoriaId,
        };

        //aqui voy
        this.servicedetcondproducto.NewSingle(option).then(data => {
            this.DatosDetalleProCond.DetalleCondimentoProductos.push(data);
            this.presentToast();
        }).catch(error => {
            this.presentToastError();
        });

    }



    // removeOption(index) {
    //     (this.customExtrasTA).splice(index, 1);
    // }



    // eliminar
    // Eliminar(DetalleCargaCondimentoId: string) {
    //     Swal({
    //         title: 'Eliminar',
    //         html: '¿Está seguro de que desea eliminar la carga condimento?' +
    //             '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsAccept" type="button" role="button"" class="customSwalBtnGreen">' + 'Aceptar' + '</button>' +
    //             '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsCancel" type="button" role="button"" class="customSwalBtnRed">' + 'Cancelar' + '</button>',
    //         showConfirmButton: false
    //     });
    //     let btn = document.getElementById('btnGiveOptionsAccept');
    //     btn.addEventListener('click', () => {
    //         Swal.close();
    //         this.serviceDetalleCarga.Delete(DetalleCargaCondimentoId).then(data => {
    //             this.DatosDetalleProCond = this.DatosDetalleProCond.filter((object: ICargaDetalles) => object.DetalleCargaCondimentoId !== DetalleCargaCondimentoId);
    //             this.presentToastDelete();
    //         }).catch(error => {
    //             this.presentToastError();
    //         });
    //     })
    //     let btn2 = document.getElementById('btnGiveOptionsCancel');
    //     btn2.addEventListener('click', () => {
    //         Swal.close();
    //     })
    // }


    presentToastDelete() {
        let toast = this.toastr.create({
            message: 'Detalle Carga Eliminado Exitosamente',
            duration: 3000,
            position: 'top'
        });
        toast.onDidDismiss(() => {
            console.log('Dismissed toast');
        });
        toast.present();
    }
}
