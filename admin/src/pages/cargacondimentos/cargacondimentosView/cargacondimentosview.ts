import { Component } from '@angular/core';
import { NavParams } from 'ionic-angular';
import {
    FormGroup,
    FormBuilder
} from '@angular/forms';
import { ToastController } from 'ionic-angular';
import { ICargaCondimentos } from '../../../service/cargacondimentos/cargacondimentos.interface';
import { CargaCondimentosService } from '../../../service/cargacondimentos/cargacondimentos.service';
import { CargaDetallesService } from '../../../service/cargadetalles/cargadetalles.service';
import { CondimentosService } from '../../../service/condimentos/condimentos.service';
import { StoreProvider } from '../../../providers/store/store';
import { ICargaDetalles, ICargaDetallesForm } from '../../../service/cargadetalles/cargadetalles.interface';
import Swal from 'sweetalert2'
import { CargaCondimentosPage } from '../cargacondimentos';
import { NavController } from 'ionic-angular';
@Component({
    selector: 'page-cargacondimentosview',
    templateUrl: 'cargacondimentosview.html',
})

export class CargaCondimentosviewPage {
    idStore: any
    mForma: FormGroup;
    submitted = false;
    mCargaCondimentosSelect: ICargaCondimentos;
    DatosDetalleCarga: any;
    DatosCondimentos: any;
    customExtrasTA: ICargaDetallesForm[];
    EstadoCarga: boolean;
    constructor(
        public navParams: NavParams,
        private formBuilder: FormBuilder,
        private service: CargaCondimentosService,
        private serviceDetalleCarga: CargaDetallesService,
        private toastr: ToastController,
        private serviceCondimentos: CondimentosService,
        public storeProvider: StoreProvider,
        public nav: NavController,
    ) {
        this.EstadoCarga = false;
        this.idStore = this.storeProvider.getCurrent().id;
        this.mForma = this.generarFormulario();
        this.DatosDetalleCarga = [];
        this.getAllCondimentos();
        this.customExtrasTA = [];
        this.CargaCondimentosById();
    }

    CargaCondimentosById() {
        let cargacondiParam = this.navParams.get('Datos');
        console.log('cargacondimentoParam', cargacondiParam)
        if (cargacondiParam.Estado === 'Finalizado') {
            console.log('1')
            this.EstadoCarga = true;
        } else {
            console.log('2')
            this.EstadoCarga = false;
        }
        this.serviceDetalleCarga.AllxIdCarga(cargacondiParam.CargaCondimentoId).then(data => {
            this.DatosDetalleCarga = data;
            this.mForma.setValue({
                Nombre: this.DatosDetalleCarga[0].CargaCondimento.Nombre,
                Descripcion: this.DatosDetalleCarga[0].CargaCondimento.Descripcion,
                Estado: 'Activo'
            });
        }).catch(error => {
            this.presentToastError();
        });

    }

    get f() { return this.mForma.controls; }

    generarFormulario() {
        return this.formBuilder.group({
            Nombre: [''],
            Descripcion: [''],
            Estado: ['Activo']
        });
    }

    onSubmit() {
        this.submitted = true;
        if (this.mForma.invalid) {
            return;
        } else {
            this.mCargaCondimentosSelect = this.mForma.value as ICargaCondimentos;
            this.actualizar();
        }
    }


    actualizar() {
        this.mCargaCondimentosSelect.StoreId = 26;
        const body = {
            CargaCondimentoId: this.DatosDetalleCarga[0].CargaCondimento.CargaCondimentoId,
            Nombre: this.mForma.value.Nombre,
            Descripcion: this.mForma.value.Descripcion,
            CreatedAt: "2021-03-03",
            Estado: this.mCargaCondimentosSelect.Estado,
            StoreId: this.mCargaCondimentosSelect.StoreId,
            DetalleCargaCondimentos: this.DatosDetalleCarga
        };
        this.serviceDetalleCarga.Update(body).then(data => {
            this.nav.push(CargaCondimentosPage);
            this.presentToast();
        }).catch(error => {
            this.presentToastError();
        });
    }

    getAllCondimentos() {
        this.serviceCondimentos.AllPage(this.idStore).then(data => {
            this.DatosCondimentos = data;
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
            message: 'Error en  Carga de Condimentos',
            duration: 3000,
            position: 'top'
        });

        toast.onDidDismiss(() => {
            console.log('Dismissed toast');
        });

        toast.present();
    }

    addOption() {
        let option = {
            CondimentoId: this.DatosDetalleCarga[0].CondimentoId,
            Totalidad: 0,
            CargaCondimentoId: this.DatosDetalleCarga[0].CargaCondimentoId,
        };
        this.serviceDetalleCarga.New(option).then(data => {
            this.DatosDetalleCarga.push(data);
            this.presentToast();
        }).catch(error => {
            this.presentToastError();
        });

    }



    removeOption(index) {
        (this.customExtrasTA).splice(index, 1);
    }



    // eliminar
    Eliminar(DetalleCargaCondimentoId: string) {
        Swal({
            title: 'Eliminar',
            html: '¿Está seguro de que desea eliminar la carga condimento?' +
                '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsAccept" type="button" role="button"" class="customSwalBtnGreen">' + 'Aceptar' + '</button>' +
                '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsCancel" type="button" role="button"" class="customSwalBtnRed">' + 'Cancelar' + '</button>',
            showConfirmButton: false
        });
        let btn = document.getElementById('btnGiveOptionsAccept');
        btn.addEventListener('click', () => {
            Swal.close();
            this.serviceDetalleCarga.Delete(DetalleCargaCondimentoId).then(data => {
                this.DatosDetalleCarga = this.DatosDetalleCarga.filter((object: ICargaDetalles) => object.DetalleCargaCondimentoId !== DetalleCargaCondimentoId);
                this.presentToastDelete();
            }).catch(error => {
                this.presentToastError();
            });
        })
        let btn2 = document.getElementById('btnGiveOptionsCancel');
        btn2.addEventListener('click', () => {
            Swal.close();
        })
    }


    presentToastDelete() {
        let toast = this.toastr.create({
            message: 'Detalle Carga Eliminado Exitosamente',
            duration: 3000,
            position: 'top'
        });
        toast.onDidDismiss(() => {
            console.log('Dismissed toast');
        });
        toast.present();
    }
}
