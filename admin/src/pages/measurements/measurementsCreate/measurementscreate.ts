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
            this.presentToast('Ingrese un nombre');
            return;
        } else {
            this.mMedidasSelect = this.mForma.value as IMeasurements;
            this.mMedidasSelect.StoreIdAux = this.idStore;
            this.service.New(this.mMedidasSelect).then(() => {
                this.nav.push(ADMIN_PAGES.MEASUREMENTS_PAGE);
                this.presentToast('Medida agregada');
            }).catch(() => {
                this.presentToast('Error en medidas');
            });
        }
    }

    

    /**
     * show errors
     * @param text 
     */
     presentToast(text: string) {
        let toast = this.toastr.create({
            message: text,
            duration: 3000,
            position: 'top'
        });
        toast.onDidDismiss(() => {});
        toast.present();
    }
}
