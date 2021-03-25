import { Component } from '@angular/core';
import { NavParams } from 'ionic-angular';
import {
    FormGroup,
    FormBuilder
} from '@angular/forms';
import { ICondimentos } from '../../../service/condimentos/condimentos.interface';
import { CondimentosService } from '../../../service/condimentos/condimentos.service';
import { ToastController } from 'ionic-angular';
import { NavController } from 'ionic-angular';
import { CondimentosPage } from '../condimentos';
@Component({
    selector: 'page-condimentosview',
    templateUrl: 'condimentosview.html',
})

export class CondimentosviewPage {
    mForma: FormGroup;
    submitted = false;
    mCondimentosSelect: ICondimentos;
    nombrevalidator: boolean;
    descripcionvalidator: boolean;
    constructor(
        public navParams: NavParams,
        private formBuilder: FormBuilder,
        private service: CondimentosService,
        private toastr: ToastController,
        public nav: NavController,
    ) {
        this.mForma = this.generarFormulario();
        this.CondimentosById();
        this.nombrevalidator = false;
        this.descripcionvalidator = false;
    }

    CondimentosById() {
        let categoryParam = this.navParams.get('Datos');
        this.mForma.setValue({
            Nombre: categoryParam.Nombre,
            Descripcion: categoryParam.Descripcion,
            Cantidad: categoryParam.Cantidad,
            CreatedAt: categoryParam.CreatedAt,
            StoreId: categoryParam.CreatedAt,
            CondimentoId: categoryParam.CondimentoId
        });
    }

    get f() { return this.mForma.controls; }

    generarFormulario() {
        return this.formBuilder.group({
            CondimentoId: [''],
            Nombre: [''],
            Descripcion: [''],
            Cantidad: [0],
            CreatedAt: [''],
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
            this.mCondimentosSelect = this.mForma.value as ICondimentos;
            this.actualizar();
        }
    }


    actualizar() {
        this.mCondimentosSelect.StoreId = 26;
        this.mCondimentosSelect.CreatedAt = '2021-02-24';
        this.service.Update(this.mCondimentosSelect).then(data => {
            this.nav.push(CondimentosPage);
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
            message: 'Error en Condimentos',
            duration: 3000,
            position: 'top'
        });

        toast.onDidDismiss(() => {
            console.log('Dismissed toast');
        });

        toast.present();
    }
}
