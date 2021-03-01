import { Component } from '@angular/core';
import {
    FormGroup,
    FormBuilder
} from '@angular/forms';
import { Condimentos, ICondimentos } from '../../../service/condimentos/condimentos.interface';
import { CondimentosService } from '../../../service/condimentos/condimentos.service';
import { ToastController } from 'ionic-angular';
import { StoreProvider } from '../../../providers/store/store';
import { ICargaDetalles, CargaDetalles } from '../../../service/cargadetalles/cargadetalles.interface';
import { CargaDetallesService } from '../../../service/cargadetalles/cargadetalles.service';

@Component({
    selector: 'page-cargadetallescreate',
    templateUrl: 'cargadetallescreate.html',
})

export class CargaDetallescreatePage {
    submitted = false;
    mForma: FormGroup;
    mCargaDetalleSelect: ICargaDetalles;
    idStore: any
    DatosCondimentos: any;
    constructor(
        private formBuilder: FormBuilder,
        private service: CargaDetallesService,
        public storeProvider: StoreProvider,
        private serviceCondimentos: CondimentosService,
        private toastr: ToastController

    ) {
        this.DatosCondimentos = [];
        this.mCargaDetalleSelect = CargaDetalles.empy();
        this.mForma = this.generarFormulario();
        this.idStore = this.storeProvider.getCurrent().id;
        this.getAllCondimentos();
    }

    get f() { return this.mForma.controls; }

    generarFormulario() {
        return this.formBuilder.group({
            // Nombre: [''],
            CondimentoId: [''],
            Totalidad: 0,
            // Cantidad: [0],
            // CreatedAt: [''],
        });

    }

    onSubmit() {
        this.submitted = true;
        if (this.mForma.invalid) {
            return;
        } else {
            this.mCargaDetalleSelect = this.mForma.value as ICargaDetalles;
            this.guardar();
        }
    }



    guardar() {
        this.mCargaDetalleSelect.CargaCondimentoId = 5;
        // this.mCargaDetalleSelect.Totalidad = 800;
        //this.mCargaDetalleSelect.StoreId = 26;
        this.service.New(this.mCargaDetalleSelect).then(data => {
            this.presentToast();
        }).catch(error => {
            this.presentToastError();
        });
    }

    presentToast() {
        let toast = this.toastr.create({
            message: 'Carga Detalle Guardado Exitosamente',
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
            message: 'Error en Carga Detalle',
            duration: 3000,
            position: 'top'
        });

        toast.onDidDismiss(() => {
            console.log('Dismissed toast');
        });

        toast.present();
    }


    getAllCondimentos() {
        this.serviceCondimentos.AllPage(this.idStore).then(data => {
            this.DatosCondimentos = data;
            console.log("condimentos", this.DatosCondimentos)
        }).catch(error => {
            this.presentToastError();
        });
    }
}
