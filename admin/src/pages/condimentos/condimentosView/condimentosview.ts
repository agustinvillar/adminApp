import { Component } from '@angular/core';
import { NavParams } from 'ionic-angular';
import {
    FormGroup,
    FormBuilder
} from '@angular/forms';
import { ICondimentos } from '../../../service/condimentos/condimentos.interface';
import { CondimentosService } from '../../../service/condimentos/condimentos.service';
import { ToastController } from 'ionic-angular';

@Component({
    selector: 'page-condimentosview',
    templateUrl: 'condimentosview.html',
})

export class CondimentosviewPage {
    mForma: FormGroup;
    submitted = false;
    mCondimentosSelect: ICondimentos;
    constructor(
        public navParams: NavParams,
        private formBuilder: FormBuilder,
        private service: CondimentosService,
        private toastr: ToastController
    ) {
        this.mForma = this.generarFormulario();
        this.CondimentosById();
    }

    CondimentosById() {
        let categoryParam = this.navParams.get('Datos');
        this.mForma.setValue({
            Nombre: categoryParam.Nombre,
            Descripcion: categoryParam.Descripcion,
            Cantidad: categoryParam.Cantidad,
            CreatedAt: categoryParam.CreatedAt,
            StoreId: categoryParam.CreatedAt,
        });
    }

    get f() { return this.mForma.controls; }

    generarFormulario() {
        return this.formBuilder.group({
            Nombre: [''],
            Descripcion: [''],
            Cantidad: [0],
            CreatedAt: [''],
            StoreId: [''],
        });
    }

    onSubmit() {
        this.submitted = true;
        if (this.mForma.invalid) {
            return;
        } else {
            this.mCondimentosSelect = this.mForma.value as ICondimentos;
            this.actualizar();
        }
    }


    actualizar() {
        this.mCondimentosSelect.StoreId = 1;
        this.mCondimentosSelect.CreatedAt = '2021-02-24';
        this.service.New(this.mCondimentosSelect).then(data => {
            this.presentToast();
        }).catch(error => {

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

}
