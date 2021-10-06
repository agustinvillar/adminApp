import { Component } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { IonicPage, NavController, NavParams, ToastController } from 'ionic-angular';
import { ADMIN_PAGES } from '../../../providers/pages';
import { StoreProvider } from '../../../providers/store/store';
import { IForms } from '../../../service/forms/forms.interface';
import { FormsService } from '../../../service/forms/forms.service';
import { IngredientsService } from '../../../service/ingredients/ingredients.service';
import { MeasurementsService } from '../../../service/measurements/measurements.service';

@IonicPage()
@Component({
    selector: 'page-formsview',
    templateUrl: 'formsview.html',
})

export class FormsviewPage {
    mFormasVentas: any;
    mMedidas: any;
    mCondimentos: any;
    mForma: FormGroup;
    submitted = false;
    mFormasSelect: IForms;
    Unidadvalidator: boolean;
    Cantidadvalidator: boolean;
    CondimentoValidator: boolean;
    MedidaValidator: boolean;
    idStore: any
    constructor(
        public navParams: NavParams,
        public storeProvider: StoreProvider,
        private formBuilder: FormBuilder,
        private service: FormsService,
        private toastr: ToastController,
        public nav: NavController,
        private serviceMedidas: MeasurementsService,
        private serviceCondimentos: IngredientsService,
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
        })
    }

    getAllMedidas() {
      this.serviceMedidas.AllPage(this.idStore).then(data => {
        this.mMedidas = data;
      });
    }

    getxCondimentos() {
        this.serviceCondimentos.AllPage(this.idStore).then(data => {
            this.mCondimentos = data;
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
        if (this.mForma.value.Cantidad === "" && this.mForma.value.CondimentoId === "" && this.mForma.value.MedidaId === "") {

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
        if (this.mForma.value.Cantidad === "") {
            this.Cantidadvalidator = true;
            return;
        } else {
            this.Cantidadvalidator = false;
            this.CondimentoValidator = false;
            this.MedidaValidator = false;
        }
        this.submitted = true;
        if (this.mForma.invalid) {
            return;
        } else {
            this.mFormasSelect = this.mForma.value as IForms;
            this.actualizar();
        }
    }


    actualizar() {
        this.mFormasSelect.StoreIdAux = this.idStore;
        this.service.Update(this.mFormasSelect).then(data => {
            this.nav.push(ADMIN_PAGES.FORMS_PAGE);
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
