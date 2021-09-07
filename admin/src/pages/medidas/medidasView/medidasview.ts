import { Component } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { IonicPage, NavController, NavParams, ToastController } from 'ionic-angular';
import { ADMIN_PAGES } from '../../../providers/pages';
import { StoreProvider } from '../../../providers/store/store';
import { IMedidas } from '../../../service/medidas/medidas.interface';
import { MedidasService } from '../../../service/medidas/medidas.service';

@IonicPage()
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


    generarFormulario() {
        return this.formBuilder.group({
            MedidaId: [''],
            Nombre: [''],
            Descripcion: [''],
            StoreId: [''],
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
            this.mMedidasSelect = this.mForma.value as IMedidas;
            this.actualizar();
        }
    }


    actualizar() {
        this.mMedidasSelect.StoreId = this.idStore;
        this.service.Update(this.mMedidasSelect).then(data => {
            this.nav.push(ADMIN_PAGES.MEDIDAS_PAGE);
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
