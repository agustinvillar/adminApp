import { Component } from '@angular/core';
import {
    FormGroup,
    FormBuilder,
    Validators
} from '@angular/forms';;
import { ToastController } from 'ionic-angular';
import { MedidasPage } from '../medidas';
import { NavController } from 'ionic-angular';
import { StoreProvider } from '../../../providers/store/store';
import { IMedidas, Medidas } from '../../../service/medidas/medidas.interface';
import { MedidasService } from '../../../service/medidas/medidas.service';
@Component({
    selector: 'page-condimentoscreate',
    templateUrl: 'medidascreate.html',
})

export class MedidascreatePage {
    submitted = false;
    mForma: FormGroup;
    mMedidasSelect: IMedidas;
    idStore: any
    nombrevalidator: boolean;
    descripcionvalidator: boolean;
    constructor(
        private formBuilder: FormBuilder,
        private service: MedidasService,
        private toastr: ToastController,
        public nav: NavController,
        public storeProvider: StoreProvider,

    ) {
        this.idStore = this.storeProvider.getCurrent().id;
        this.mMedidasSelect = Medidas.empy();
        this.mForma = this.generarFormulario();
        this.nombrevalidator = false;
        this.descripcionvalidator = false;
    }



    get f() { return this.mForma.controls; }

    generarFormulario() {
        return this.formBuilder.group({
            Nombre: [""],
            Descripcion: [""],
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
            this.guardar();
        }
    }



    guardar() {
        this.mMedidasSelect.StoreIdAux = this.idStore;
        this.service.New(this.mMedidasSelect).then(data => {
            this.nav.push(MedidasPage);
            this.presentToast();
        }).catch(error => {
            this.presentToastError();
        });
    }

    presentToast() {
        let toast = this.toastr.create({
            message: 'Medida Guardado Exitosamente',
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
