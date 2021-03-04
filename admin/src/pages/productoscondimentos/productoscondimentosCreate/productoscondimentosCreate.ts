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

@Component({
    selector: 'page-productoscondimentoscreate',
    templateUrl: 'productoscondimentoscreate.html',
})

export class ProductosCondimentoscreatePage {
    submitted = false;
    mForma: FormGroup;
    mProductosCondimentosSelect: IProductosCondimentos;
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
        private toastr: ToastController,
        public storeProvider: StoreProvider,
        private serviceCondimentos: CondimentosService,
        public itemProvider: ItemProvider
    ) {
        this.idStore = this.storeProvider.getCurrent().id;
        this.getAllCondimentos();
        this.customExtrasTA = [];
        this.mProductosCondimentosSelect = Condimentos.empy();
        this.mForma = this.generarFormulario();
        this.checkCategories();
        this.ProductoCategoriaIdTemp = 0;
    }

    get f() { return this.mForma.controls; }

    generarFormulario() {
        return this.formBuilder.group({
            IdProducto: [''],
            IdCategoria: [''],
            Producto: [''],
            Categoria: [''],
        });

    }

    onSubmit() {
      //  console.log(this.mForma.value)
        this.submitted = true;
        if (this.mForma.invalid) {
            return;
        } else {
  
            this.mProductosCondimentosSelect = this.mForma.value as IProductosCondimentos;
            //this.mProductosCondimentosSelect.IdCategoria=this.mForma.value.IdCategoria.categoryId;
            //this.mProductosCondimentosSelect.IdProducto=this.mForma.value.IdProducto.id;
           console.log("categoria",this.mForma.value.IdCategoria.name)
             console.log("producto",this.mForma.value.IdProducto.name)
            this.mProductosCondimentosSelect.Categoria=this.mForma.value.IdCategoria.name;
            this.mProductosCondimentosSelect.Producto=this.mForma.value.IdProducto.name;
       
        console.log('ultimo formulario',this.mProductosCondimentosSelect)
            this.guardar();
        }
    }

    getAllCondimentos() {
        this.serviceCondimentos.AllPage(this.idStore).then(data => {
            this.DatosCondimentos = data;
            // console.log("condimentos", this.DatosCondimentos)
        }).catch(error => {
            this.presentToastError();
        });
    }

    guardar() {
        this.mProductosCondimentosSelect.StoreId = 26;
        const body = {
            IdCategoria: this.mProductosCondimentosSelect.IdCategoria,
            IdProducto: this.mProductosCondimentosSelect.IdProducto,
            StoreId: this.mProductosCondimentosSelect.StoreId,
            DetalleCargaCondimentos: this.customExtrasTA
        };
        this.service.New(body).then(data => {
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
            //este id que esta comentaedo lo tiene que meter en la api
            // ProductoCategoriaId: this.ProductoCategoriaIdTemp,
            StoreId: 26
        };

        this.customExtrasTA.push(option);
    }

    removeOption(index) {
        (this.customExtrasTA).splice(index, 1);
    }

    productos(datos: any) {
         //console.log(datos.categoryId)
        // let catId = "z29UMe3W09CVA6iDAQIv";
        this.itemProvider.findByCategory(datos.categoryId).subscribe(async items => {
            this.items = items;
        });
    }


    checkCategories() {
        this.categoryStore = this.storeProvider.getCategories();
        //console.log("categorias uju",this.categoryStore)
    }


}
