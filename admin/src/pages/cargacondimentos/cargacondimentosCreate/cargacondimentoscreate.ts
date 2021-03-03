import { Component } from '@angular/core';
import {
    FormGroup,
    FormBuilder
} from '@angular/forms';
import { Condimentos, ICondimentos } from '../../../service/condimentos/condimentos.interface';
import { ToastController } from 'ionic-angular';
import { CargaCondimentosService } from '../../../service/cargacondimentos/cargacondimentos.service';
import { ICargaCondimentos } from '../../../service/cargacondimentos/cargacondimentos.interface';
import { ICargaDetallesForm } from '../../../service/cargadetalles/cargadetalles.interface';
import { CondimentosService } from '../../../service/condimentos/condimentos.service';
import { StoreProvider } from '../../../providers/store/store';
import * as Enums from '../../../app/enums';
import { Events } from 'ionic-angular';

@Component({
    selector: 'page-cargacondimentoscreate',
    templateUrl: 'cargacondimentoscreate.html',
})

export class CargaCondimentoscreatePage {
    submitted = false;
    mForma: FormGroup;
    mCargaCondimentosSelect: ICargaCondimentos;
    DatosCondimentos: any;
    idStore: any
    extraTab: Enums.extraTab;

    customExtrasTA: ICargaDetallesForm[];

    constructor(
        private formBuilder: FormBuilder,
        private service: CargaCondimentosService,
        private toastr: ToastController,
        public storeProvider: StoreProvider,
        private serviceCondimentos: CondimentosService,
        public events: Events,


    ) {
        this.idStore = this.storeProvider.getCurrent().id;
        this.getAllCondimentos();
        this.customExtrasTA = [];
        this.mCargaCondimentosSelect = Condimentos.empy();
        this.mForma = this.generarFormulario();
        this.events.subscribe('saveExtras', () => {
            console.log(this.events)
            this.submit();
        });
    }

    submit() {

    }

    get f() { return this.mForma.controls; }

    generarFormulario() {
        return this.formBuilder.group({
            Nombre: [''],
            Descripcion: [''],
        });

    }

    onSubmit() {
        this.submitted = true;
        if (this.mForma.invalid) {
            return;
        } else {
            this.mCargaCondimentosSelect = this.mForma.value as ICondimentos;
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
        this.mCargaCondimentosSelect.StoreId = 26;
        this.service.New(this.mCargaCondimentosSelect).then(data => {
            this.presentToast();
        }).catch(error => {
            this.presentToastError();
        });
    }

    presentToast() {
        let toast = this.toastr.create({
            message: 'Carga de Condimento Guardado Exitosamente',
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
            message: 'Error en Carga de Condimentos',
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

}
