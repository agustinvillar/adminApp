import { Component } from '@angular/core';
import { NavParams } from 'ionic-angular';
import {
    FormGroup,
    FormBuilder
} from '@angular/forms';
import { ICondimentos } from '../../../service/condimentos/condimentos.interface';
import { ToastController } from 'ionic-angular';
import { NavController } from 'ionic-angular';
import { MedidasPage } from '../medidas';
import { StoreProvider } from '../../../providers/store/store';
import { IMedidas } from '../../../service/medidas/medidas.interface';
import { MedidasService } from '../../../service/medidas/medidas.service';
@Component({
    selector: 'page-medidasview',
    templateUrl: 'medidasview.html',
})

export class MedidasviewPage {
    mForma: FormGroup;
    submitted = false;
    mMedidasSelect: IMedidas;
    nombrevalidator: boolean;
    descripcionvalidator: boolean;
    idStore: any
    constructor(
        public navParams: NavParams,
        public storeProvider: StoreProvider,
        private formBuilder: FormBuilder,
        private service: MedidasService,
        private toastr: ToastController,
        public nav: NavController,
    ) {
        this.idStore = this.storeProvider.getCurrent().id;
        this.mForma = this.generarFormulario();
        this.MedidaById();
        this.nombrevalidator = false;
        this.descripcionvalidator = false;
    }

    MedidaById() {
        let DataParam = this.navParams.get('Datos');
        this.mForma.setValue({
            Nombre: DataParam.Nombre,
            Descripcion: DataParam.Descripcion,
            StoreId: DataParam.StoreId,
            MedidaId: DataParam.MedidaId,
        });
    }

    get f() { return this.mForma.controls; }

    generarFormulario() {
        return this.formBuilder.group({
            MedidaId: [''],
            Nombre: [''],
            Descripcion: [''],
            StoreId: [''],
        });
    }

    onSubmit() {
        if (this.mForma.value.Nombre === "" && this.mForma.value.Descripcion === "") {
            this.nombrevalidator = true;
            this.descripcionvalidator = true;
        }
        if (this.mForma.value.Nombre === "") {
            this.nombrevalidator = true;
            return;
        } if (this.mForma.value.Descripcion === "") {
            this.descripcionvalidator = true;
            return;
        } else {
            this.descripcionvalidator = false;
            this.nombrevalidator = false;
        }
        this.submitted = true;
        if (this.mForma.invalid) {
            return;
        } else {
            this.mMedidasSelect = this.mForma.value as IMedidas;
            this.actualizar();
        }
    }


    actualizar() {
        this.mMedidasSelect.StoreId = this.idStore;
        this.service.Update(this.mMedidasSelect).then(data => {
            this.nav.push(MedidasPage);
            this.presentToast();
        }).catch(error => {
            this.presentToastError();
        });
    }


    presentToast() {
        let toast = this.toastr.create({
            message: 'Medida Actualizada Exitosamente',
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
            message: 'Error en Medida',
            duration: 3000,
            position: 'top'
        });

        toast.onDidDismiss(() => {
            console.log('Dismissed toast');
        });

        toast.present();
    }
}
