import { Component } from '@angular/core';
import {
    FormGroup,
    FormBuilder
} from '@angular/forms';
import { Condimentos, ICondimentos } from '../../../service/condimentos/condimentos.interface';
import { CondimentosService } from '../../../service/condimentos/condimentos.service';
import { ToastController } from 'ionic-angular';
import { CondimentosPage } from '../condimentos';
import { NavController } from 'ionic-angular';

@Component({
    selector: 'page-condimentoscreate',
    templateUrl: 'condimentoscreate.html',
})

export class CondimentoscreatePage {
    submitted = false;
    mForma: FormGroup;
    mCondimentosSelect: ICondimentos;

    constructor(
        private formBuilder: FormBuilder,
        private service: CondimentosService,
        private toastr: ToastController,
        public nav: NavController,

    ) {
        this.mCondimentosSelect = Condimentos.empy();
        this.mForma = this.generarFormulario();

    }



    get f() { return this.mForma.controls; }

    generarFormulario() {
        return this.formBuilder.group({
            Nombre: [''],
            Descripcion: [''],
            Cantidad: [0],
            CreatedAt: [''],
        });

    }

    onSubmit() {
        this.submitted = true;
        if (this.mForma.invalid) {
            return;
        } else {
            this.mCondimentosSelect = this.mForma.value as ICondimentos;
            this.guardar();
            this.nav.push(CondimentosPage);

        }
    }



    guardar() {
        this.mCondimentosSelect.StoreId = 26;
        this.service.New(this.mCondimentosSelect).then(data => {
            this.presentToast();
        }).catch(error => {
            this.presentToastError();
        });
    }

    presentToast() {
        let toast = this.toastr.create({
            message: 'Condimento Guardado Exitosamente',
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
