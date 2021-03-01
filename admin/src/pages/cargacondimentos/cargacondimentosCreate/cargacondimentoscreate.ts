import { Component } from '@angular/core';
import {
    FormGroup,
    FormBuilder
} from '@angular/forms';
import { Condimentos, ICondimentos } from '../../../service/condimentos/condimentos.interface';
import { ToastController } from 'ionic-angular';
import { CargaCondimentosService } from '../../../service/cargacondimentos/cargacondimentos.service';
import { ICargaCondimentos } from '../../../service/cargacondimentos/cargacondimentos.interface';
import { CondimentosService } from '../../../service/condimentos/condimentos.service';
import { StoreProvider } from '../../../providers/store/store';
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
    constructor(
        private formBuilder: FormBuilder,
        private service: CargaCondimentosService,
        private toastr: ToastController,
        public storeProvider: StoreProvider,
        private serviceCondimentos: CondimentosService,

    ) {
        this.idStore = this.storeProvider.getCurrent().id;
        this.getAllCondimentos();
        this.mCargaCondimentosSelect = Condimentos.empy();
        this.mForma = this.generarFormulario();
    }

    get f() { return this.mForma.controls; }

    generarFormulario() {
        return this.formBuilder.group({
            Nombre: [''],
            Descripcion: [''],
            CreatedAt: [''],
            CondimentoId: [''],
            Totalidad: 0,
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
            console.log("condimentos", this.DatosCondimentos)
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

}
