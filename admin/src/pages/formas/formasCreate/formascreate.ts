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
    Cantidadvalidator: boolean = false;
    CondimentoValidator: boolean = false;
    MedidaValidator: boolean = false;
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
    }



    get f() { return this.mForma.controls; }

    generarFormulario() {
        return this.formBuilder.group({
            MedidaId: [""],
            CondimentoId: [""],
            Unidad: [""],
            Cantidad: [""],
            Totalidad: [""],
            FormaVentaFkId: [""],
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
            this.guardar();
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
