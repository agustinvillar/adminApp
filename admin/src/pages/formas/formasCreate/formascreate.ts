import { Component } from '@angular/core';
import {
    FormGroup,
    FormBuilder,
    Validators
} from '@angular/forms';;
import { ToastController } from 'ionic-angular';
import { FormasPage } from '../formas';
import { NavController } from 'ionic-angular';
import { StoreProvider } from '../../../providers/store/store';
import { Formas, IFormas } from '../../../service/formas/formas.interface';
import { FormasService } from '../../../service/formas/formas.service';
import { MedidasService } from '../../../service/medidas/medidas.service';
import { CondimentosService } from '../../../service/condimentos/condimentos.service';
import { CDK_CONNECTED_OVERLAY_SCROLL_STRATEGY_PROVIDER_FACTORY } from '@angular/cdk/overlay/typings/overlay-directives';
@Component({
    selector: 'page-formascreate',
    templateUrl: 'formascreate.html',
})

export class FormascreatePage {
    mMedidas: any;
    mCondimentos: any;
    submitted = false;
    mForma: FormGroup;
    mFormasSelect: IFormas;
    idStore: any
    Unidadvalidator: boolean = false;
    CondimentoValidator: boolean = false;
    MedidaValidator: boolean = false;
    UniMinvalidator: boolean = false;
    mMedidasMinimas = [];
    mMedidasSingle = [];
    constructor(
        private formBuilder: FormBuilder,
        private service: FormasService,
        private serviceMedidas: MedidasService,
        private serviceCondimentos: CondimentosService,
        private toastr: ToastController,
        public nav: NavController,
        public storeProvider: StoreProvider,

    ) {
        this.mMedidas = [];
        this.mCondimentos = [];
        this.idStore = this.storeProvider.getCurrent().id;
        this.mFormasSelect = Formas.empy();
        this.mForma = this.generarFormulario();
        this.getxCondimentos();
        this.getAllMedidas();
        this.mMedidasMinimas = [];
    }



    get f() { return this.mForma.controls; }

    generarFormulario() {
        return this.formBuilder.group({
            MedidaId: [""],
            CondimentoId: [""],
            Unidad: [0],
            Cantidad: [0],
            Totalidad: [0],
            FormaVentaFkId: [""],
            MedidaMinimaId: [""],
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



    onSubmit() {

        for (let i = 0; i < this.mForma.value.MedidaId.length; i++) {
            const TCDocumentonuevo = this.mForma.value.MedidaId[i].split('*');
            const Nombre: string = TCDocumentonuevo[1];
            const id: string = TCDocumentonuevo[0];
            this.mMedidasSingle.push(id)
        }
        this.mForma.value.MedidaId = this.mMedidasSingle;

        if (this.mForma.value.CondimentoId === "" && this.mForma.value.MedidaId === "" && this.mForma.value.MedidaMinimaId === "") {
            this.CondimentoValidator = true;
            this.MedidaValidator = true;
            this.UniMinvalidator = true;
        } if (this.mForma.value.MedidaId === "") {
            this.MedidaValidator = true;
            return;
        } if (this.mForma.value.CondimentoId === "") {
            this.CondimentoValidator = true;
            return;
        } if (this.mForma.value.MedidaMinimaId === "") {
            this.UniMinvalidator = true;
            return;
        } else {
            this.UniMinvalidator = false;
            this.CondimentoValidator = false;
            this.MedidaValidator = false;
        }
        this.submitted = true;
        if (this.mForma.invalid) {
            return;
        } else {
            this.mFormasSelect = this.mForma.value as IFormas;
            this.guardar();
        }
    }

    llenarUnidadMinima() {
        const mMedidasMinimastemp = this.mForma.value.MedidaId;
        for (let i = 0; i < mMedidasMinimastemp.length; i++) {
            const TCDocumentonuevo = mMedidasMinimastemp[i].split('*');
            const Nombre: string = TCDocumentonuevo[1];
            const id: string = TCDocumentonuevo[0];

            const json = {
                MedidaMinimaId: id,
                Nombre: Nombre,
            };
            this.mMedidasMinimas.push(json)
        }

    }



    guardar() {
        this.mFormasSelect.StoreIdAux = this.idStore;
        this.service.New(this.mFormasSelect).then(data => {
            this.nav.push(FormasPage);
            this.presentToast();
        }).catch(error => {
            this.presentToastError();
        });
    }

    presentToast() {
        let toast = this.toastr.create({
            message: 'Forma Guardado Exitosamente',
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
            message: 'Error en Forma',
            duration: 3000,
            position: 'top'
        });

        toast.onDidDismiss(() => {
            console.log('Dismissed toast');
        });

        toast.present();
    }





}
