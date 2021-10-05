import { Component } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { IonicPage, NavController, ToastController } from 'ionic-angular';
import { ADMIN_PAGES } from '../../../providers/pages';
import { StoreProvider } from '../../../providers/store/store';
import { IMeasurements, Measurements } from '../../../service/measurements/measurements.interface';
import { MeasurementsService } from '../../../service/measurements/measurements.service';

@IonicPage()
@Component({
    selector: 'page-measurementscreate',
    templateUrl: 'measurementscreate.html',
})

export class MeasurementscreatePage {
    submitted = false;
    mForma: FormGroup;
    mMedidasSelect: IMeasurements;
    idStore: any
    nombrevalidator: boolean;
    descripcionvalidator: boolean;
    constructor(
        private formBuilder: FormBuilder,
        private service: MeasurementsService,
        private toastr: ToastController,
        public nav: NavController,
        public storeProvider: StoreProvider,

    ) {
        this.idStore = this.storeProvider.getCurrent().id;
        this.mMedidasSelect = Measurements.empy();
        this.mForma = this.generarFormulario();
        this.nombrevalidator = false;
        this.descripcionvalidator = false;
    }

    generarFormulario() {
        return this.formBuilder.group({
            Nombre: [""],
            Descripcion: [""],
        });
    }

    onSubmit() {
        if (this.mForma.value.Nombre === "") {
            this.nombrevalidator = true;
        }
        if (this.mForma.value.Nombre === "") {
            this.nombrevalidator = true;
            return;
        } else {
            this.nombrevalidator = false;
        }
        this.submitted = true;
        if (this.mForma.invalid) {
            return;
        } else {
            this.mMedidasSelect = this.mForma.value as IMeasurements;
            this.guardar();
        }
    }

    guardar() {
        this.mMedidasSelect.StoreIdAux = this.idStore;
        this.service.New(this.mMedidasSelect).then(data => {
            this.nav.push(ADMIN_PAGES.MEASUREMENTS_PAGE);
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
