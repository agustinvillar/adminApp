import { Component } from '@angular/core';
import { NavParams } from 'ionic-angular';
import {
    FormGroup,
    FormBuilder
} from '@angular/forms';
import { ToastController } from 'ionic-angular';
import { ICargaCondimentos } from '../../../service/cargacondimentos/cargacondimentos.interface';
import { CargaCondimentosService } from '../../../service/cargacondimentos/cargacondimentos.service';

@Component({
    selector: 'page-cargacondimentosview',
    templateUrl: 'cargacondimentosview.html',
})

export class CargaCondimentosviewPage {
    mForma: FormGroup;
    submitted = false;
    mCargaCondimentosSelect: ICargaCondimentos;
    constructor(
        public navParams: NavParams,
        private formBuilder: FormBuilder,
        private service: CargaCondimentosService,
        private toastr: ToastController
    ) {
        this.mForma = this.generarFormulario();
        this.CargaCondimentosById();
    }

    CargaCondimentosById() {
        let cargacondiParam = this.navParams.get('Datos');
        this.mForma.setValue({
            Nombre: cargacondiParam.Nombre,
            Descripcion: cargacondiParam.Descripcion,
            CreatedAt: cargacondiParam.CreatedAt,
            StoreId: cargacondiParam.CreatedAt,
            CargaCondimentoId: cargacondiParam.CargaCondimentoId
        });
    }

    get f() { return this.mForma.controls; }

    generarFormulario() {
        return this.formBuilder.group({
            Nombre: [''],
            Descripcion: [''],
            CreatedAt: [''],
            StoreId: [''],
            CargaCondimentoId: [''],
        });
    }

    onSubmit() {
        this.submitted = true;
        if (this.mForma.invalid) {
            return;
        } else {
            this.mCargaCondimentosSelect = this.mForma.value as ICargaCondimentos;
            this.actualizar();
        }
    }


    actualizar() {
        this.mCargaCondimentosSelect.StoreId = 26;
        this.service.Update(this.mCargaCondimentosSelect).then(data => {
            this.presentToast();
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
}
