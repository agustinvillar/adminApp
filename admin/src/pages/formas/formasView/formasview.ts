import { Component } from '@angular/core';
import { NavParams } from 'ionic-angular';
import {
    FormGroup,
    FormBuilder,
    Validators
} from '@angular/forms';
import { CondimentosService } from '../../../service/condimentos/condimentos.service';
import { ToastController } from 'ionic-angular';
import { NavController } from 'ionic-angular';
import { FormasPage } from '../formas';
import { StoreProvider } from '../../../providers/store/store';
import { IFormas } from '../../../service/formas/formas.interface';
import { MedidasService } from '../../../service/medidas/medidas.service';
import { FormasService } from '../../../service/formas/formas.service';
@Component({
    selector: 'page-formasview',
    templateUrl: 'formasview.html',
})

export class FormasviewPage {
    mFormasVentas: any;
    mMedidas: any;
    mCondimentos: any;
    mForma: FormGroup;
    submitted = false;
    mFormasSelect: IFormas;
    Unidadvalidator: boolean;
    Cantidadvalidator: boolean;
    CondimentoValidator: boolean;
    MedidaValidator: boolean;
    idStore: any
    constructor(
        public navParams: NavParams,
        public storeProvider: StoreProvider,
        private formBuilder: FormBuilder,
        private service: FormasService,
        private toastr: ToastController,
        public nav: NavController,
        private serviceMedidas: MedidasService,
        private serviceCondimentos: CondimentosService,
    ) {
        this.mFormasVentas = [];
        this.idStore = this.storeProvider.getCurrent().id;
        this.mForma = this.generarFormulario();
        this.CondimentosById();
        this.Unidadvalidator = false;
        this.Cantidadvalidator = false;
        this.CondimentoValidator = false;
        this.MedidaValidator = false;
        this.getxCondimentos();
        this.getAllMedidas();
    }


    getAllFormasVenta(CondimentoId) {
        this.service.FormaVentByIdxCondimento(CondimentoId).then(data => {
            this.mFormasVentas = data;
        }).catch(error => {

        });
    }

    getAllMedidas() {
        this.serviceMedidas.AllPage(this.idStore).then(data => {
            this.mMedidas = data;
        }).catch(error => {

        });
    }

    getxCondimentos() {
        this.serviceCondimentos.AllPage(this.idStore).then(data => {
            this.mCondimentos = data;
        }).catch(error => {

        });
    }


    CondimentosById() {
        let dataParam = this.navParams.get('Datos');
        this.getAllFormasVenta(dataParam.CondimentoId);
        this.mForma.setValue({
            FormaVentaId: dataParam.FormaVentaId,
            Unidad: dataParam.Unidad,
            Cantidad: dataParam.Cantidad,
            Totalidad: dataParam.Totalidad,
            MedidaId: dataParam.MedidaId,
            StoreId: dataParam.StoreId,
            CondimentoId: dataParam.CondimentoId,
            FormaVentafkId: dataParam.FormaVentaFkId
        });
    }

    get f() { return this.mForma.controls; }

    generarFormulario() {
        return this.formBuilder.group({
            FormaVentaId: [''],
            MedidaId: [''],
            CondimentoId: [''],
            Unidad: [0],
            Cantidad: [0],
            Totalidad: [''],
            StoreId: [''],
            FormaVentafkId: ['']
        });
    }

    onSubmit() {
        if (this.mForma.value.Unidad === "" && this.mForma.value.Cantidad === "" && this.mForma.value.CondimentoId === "" && this.mForma.value.MedidaId === "") {
            this.Unidadvalidator = true;
            this.Cantidadvalidator = true;
            this.CondimentoValidator = true;
            this.MedidaValidator = true;
        } if (this.mForma.value.MedidaId === "") {
            this.MedidaValidator = true;
            return;
        } if (this.mForma.value.CondimentoId === "") {
            this.CondimentoValidator = true;
            return;
        }
        if (this.mForma.value.Unidad === "") {
            this.Unidadvalidator = true;
            return;
        } if (this.mForma.value.Cantidad === "") {
            this.Cantidadvalidator = true;
            return;
        } else {
            this.Unidadvalidator = false;
            this.Cantidadvalidator = false;
            this.CondimentoValidator = false;
            this.MedidaValidator = false;
        }
        this.submitted = true;
        if (this.mForma.invalid) {
            return;
        } else {
            this.mFormasSelect = this.mForma.value as IFormas;
            this.actualizar();
        }
    }


    actualizar() {
        this.mFormasSelect.StoreIdAux = this.idStore;
        this.service.Update(this.mFormasSelect).then(data => {
            this.nav.push(FormasPage);
            this.presentToast();
        }).catch(error => {
            this.presentToastError();
        });
    }


    presentToast() {
        let toast = this.toastr.create({
            message: 'Configuración de Compras Actualizado Exitosamente',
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
