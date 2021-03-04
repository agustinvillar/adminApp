import { Component } from '@angular/core';
import {
    FormGroup,
    FormBuilder
} from '@angular/forms';
import { Condimentos } from '../../../service/condimentos/condimentos.interface';
import { ToastController } from 'ionic-angular';
import { ICargaDetallesForm, IDetalleCondimentoProductoForm } from '../../../service/cargadetalles/cargadetalles.interface';
import { CondimentosService } from '../../../service/condimentos/condimentos.service';
import { StoreProvider } from '../../../providers/store/store';
import * as Enums from '../../../app/enums'
import { ItemProvider } from "../../../providers/item/item";
import { IProductosCondimentos } from '../../../service/productoscondimentos/productoscondimentos.interface';
import { ProductosCondimentosService } from '../../../service/productoscondimentos/productoscondimentos.service';
import { DetallecondimentoProductoService } from '../../../service/detallecondimentoproducto/detallecondimentoproducto.service';
import { IDetalleCondimentoProducto, DetalleCodimentosProductos } from '../../../service/detallecondimentoproducto/detallecondimentoproducto.interface';

@Component({
    selector: 'page-productoscondimentoscreate',
    templateUrl: 'productoscondimentoscreate.html',
})

export class ProductosCondimentoscreatePage {
    submitted = false;
    mForma: FormGroup;
    mDetallesCondimentosProductos: IDetalleCondimentoProducto;
    DatosCondimentos: any;
    idStore: any
    extraTab: Enums.extraTab;
    items: any;
    customExtrasTA: IDetalleCondimentoProductoForm[];
    categoryStore: any;
    ProductoCategoriaIdTemp: any;
    constructor(
        private formBuilder: FormBuilder,
        private service: ProductosCondimentosService,
        private serviceDetaConService: DetallecondimentoProductoService,
        private toastr: ToastController,
        public storeProvider: StoreProvider,
        private serviceCondimentos: CondimentosService,
        public itemProvider: ItemProvider
    ) {
        this.idStore = this.storeProvider.getCurrent().id;
        this.getAllCondimentos();
        this.customExtrasTA = [];
        this.mDetallesCondimentosProductos = DetalleCodimentosProductos.empy();
        this.mForma = this.generarFormulario();
        this.checkCategories();
        this.ProductoCategoriaIdTemp = 0;
    }

    get f() { return this.mForma.controls; }

    generarFormulario() {
        return this.formBuilder.group({
            IdProducto: [''],
            IdCategoria: [''],
            StoreIdAux: ['']
        });

    }

    onSubmit() {
        this.submitted = true;
        if (this.mForma.invalid) {
            return;
        } else {
            this.mDetallesCondimentosProductos = this.mForma.value as IDetalleCondimentoProducto;
            this.guardar();
        }
    }

    getAllCondimentos() {
        this.serviceCondimentos.AllPage(this.idStore).then(data => {
            this.DatosCondimentos = data;
        }).catch(error => {
            this.presentToastError();
        });
    }

    guardar() {
        const body = {
            IdCategoria: this.mDetallesCondimentosProductos.IdCategoria,
            IdProducto: this.mDetallesCondimentosProductos.IdProducto,
            StoreIdAux: this.idStore,
            DetalleCondimentoProductos: this.customExtrasTA
        };
        this.serviceDetaConService.New(body).then(data => {
            this.presentToast();
        }).catch(error => {
            this.presentToastError();
        });
    }

    //  guardarDetalleCondimentoProducto() {
    //     this.mProductosCondimentosSelect.StoreId = 26;

    //     const body = {
    //         DetalleCargaCondimentos: this.customExtrasTA
    //     };
    //     console.log("body detacondprodu", body)
    //     this.service.NewDetaConProducto(body).then(data => {
    //         this.presentToast();
    //     }).catch(error => {
    //         this.presentToastError();
    //     });
    // }

    presentToast() {
        let toast = this.toastr.create({
            message: 'Producto Categoria Guardado Exitosamente',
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
            message: 'Error en Producto Categoria',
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
            CondimentoId: undefined,
            Totalidad: undefined,
        };

        this.customExtrasTA.push(option);
    }

    removeOption(index) {
        (this.customExtrasTA).splice(index, 1);
    }

    productos(datos: any) {
        console.log(datos)
        this.itemProvider.findByCategory(datos).subscribe(async items => {
            this.items = items;
        });
    }


    checkCategories() {
        this.categoryStore = this.storeProvider.getCategories();
    }


}
