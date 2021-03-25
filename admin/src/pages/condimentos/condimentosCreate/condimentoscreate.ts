import { Component } from '@angular/core';
import {
    FormGroup,
    FormBuilder,
    Validators
} from '@angular/forms';
import { Condimentos, ICondimentos } from '../../../service/condimentos/condimentos.interface';
import { CondimentosService } from '../../../service/condimentos/condimentos.service';
import { ToastController } from 'ionic-angular';
import { CondimentosPage } from '../condimentos';
import { NavController } from 'ionic-angular';
import { StoreProvider } from '../../../providers/store/store';
@Component({
    selector: 'page-condimentoscreate',
    templateUrl: 'condimentoscreate.html',
})

export class CondimentoscreatePage {
    submitted = false;
    mForma: FormGroup;
    mCondimentosSelect: ICondimentos;
    idStore: any
    nombrevalidator: boolean;
    descripcionvalidator: boolean;
    constructor(
        private formBuilder: FormBuilder,
        private service: CondimentosService,
        private toastr: ToastController,
        public nav: NavController,
        public storeProvider: StoreProvider,

    ) {
        this.idStore = this.storeProvider.getCurrent().id;
        this.mCondimentosSelect = Condimentos.empy();
        this.mForma = this.generarFormulario();
        this.nombrevalidator = false;
        this.descripcionvalidator = false;
    }



    get f() { return this.mForma.controls; }

    generarFormulario() {
        return this.formBuilder.group({
            Nombre: [""],
            Descripcion: [""],
            Cantidad: [0],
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
            this.guardar();
        }
    }



    guardar() {
        this.mCondimentosSelect.StoreIdAux = this.idStore;
        this.service.New(this.mCondimentosSelect).then(data => {
            this.nav.push(CondimentosPage);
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
