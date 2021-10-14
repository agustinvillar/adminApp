import { Component } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { IonicPage, NavController, NavParams, ToastController } from 'ionic-angular';
import { ADMIN_PAGES } from '../../../providers/pages';
import { StoreProvider } from '../../../providers/store/store';
import { IMeasurements } from '../../../service/measurements/measurements.interface';
import { MeasurementsService } from '../../../service/measurements/measurements.service';

@IonicPage()
@Component({
    selector: 'page-measurementsview',
    templateUrl: 'measurementsview.html',
})

export class MeasurementsviewPage {
    mForma: FormGroup;
    submitted = false;
    mMedidasSelect: IMeasurements;
    nombrevalidator: boolean;
    descripcionvalidator: boolean;
    idStore: any
    constructor(
        public navParams: NavParams,
        public storeProvider: StoreProvider,
        private formBuilder: FormBuilder,
        private service: MeasurementsService,
        private toastr: ToastController,
        public nav: NavController,
    ) {
        this.idStore = this.storeProvider.getCurrent().id;
        let DataParam = this.navParams.get('Datos');
        this.mForma = this.formBuilder.group({
            MedidaId: [DataParam.MedidaId],
            Nombre: [DataParam.Nombre],
            Descripcion: [ DataParam.Descripcion],
            StoreId: [DataParam.StoreId],
        });
        this.nombrevalidator = false;
        this.descripcionvalidator = false;
    }


    onSubmit() {
        if (this.mForma.value.Nombre === "") {
            this.presentToast('Ingrese un nombre');
            return;
        } else {
            this.mMedidasSelect = this.mForma.value as IMeasurements;
            this.mMedidasSelect.StoreId = this.idStore;
            this.service.Update(this.mMedidasSelect).then(() => {
                this.nav.push(ADMIN_PAGES.MEASUREMENTS_PAGE);
                this.presentToast('Medida actualizada');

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
        toast.onDidDismiss(() => { });
        toast.present();
    }
}
