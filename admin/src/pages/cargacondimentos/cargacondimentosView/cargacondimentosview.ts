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
import { FormasService } from '../../../service/formas/formas.service';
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
    nombrevalidator: boolean;
    descripcionvalidator: boolean;
    validaterdatallecarga: boolean;
    mMedidascondimentos: any;
    DatosCondimentosFormasVenta: any;
    constructor(
        public navParams: NavParams,
        private formBuilder: FormBuilder,
        private serviceDetalleCarga: CargaDetallesService,
        private toastr: ToastController,
        private serviceCondimentos: CondimentosService,
        public storeProvider: StoreProvider,
        public nav: NavController,
        private serviceCoFormas: FormasService,
    ) {
        this.nombrevalidator = false;
        this.descripcionvalidator = false;
        this.validaterdatallecarga = false;
        this.EstadoCarga = false;
        this.idStore = this.storeProvider.getCurrent().id;
        this.mForma = this.generarFormulario();
        this.DatosDetalleCarga = [];
        this.getAllCondimentosFormas();
        this.customExtrasTA = [];
        this.CargaCondimentosById();
        this.mMedidascondimentos = [];
    }

    CargaCondimentosById() {
        this.EstadoCarga = false;
        let cargacondiParam = this.navParams.get('Datos');
        console.log("estado", cargacondiParam.Estado)

        if (cargacondiParam.Estado === 'Finalizado') {
            console.log("1")
            this.EstadoCarga = true;
            console.log("1", this.EstadoCarga)
        } else {
            console.log("2")
            this.EstadoCarga = false;
            console.log("2", this.EstadoCarga)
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

        } if (this.DatosDetalleCarga.length === 0) {
            this.presentToastAgregarDetalle();
            return;
        }
        else {
            this.descripcionvalidator = false;
            this.nombrevalidator = false;
            this.validaterdatallecarga = false;
            this.DatosDetalleCarga.forEach(p => {
                if (p.Totalidad <= 0) {
                    this.validaterdatallecarga = true;
                }
            });

            if (this.validaterdatallecarga) {
                this.presentToastAgregarDetalleDatos();
                return;
            }
        }
        this.submitted = true;
        if (this.mForma.invalid) {
            return;
        } else {
            this.mCargaCondimentosSelect = this.mForma.value as ICargaCondimentos;
            this.actualizar();
        }
    }


    presentToastAgregarDetalleDatos() {
        let toast = this.toastr.create({
            message: 'Existe un condimento sin datos o tiene datos en negativo',
            duration: 3000,
            position: 'top'
        });

        toast.onDidDismiss(() => {
            console.log('Dismissed toast');
        });

        toast.present();
    }


    presentToastAgregarDetalle() {
        let toast = this.toastr.create({
            message: 'Debe Agregar Condimentos',
            duration: 6000,
            position: 'top'
        });

        toast.onDidDismiss(() => {
            console.log('Dismissed toast');
        });

        toast.present();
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

    getAllCondimentosFormas() {
        this.serviceCoFormas.FormaVentCondimentos(this.idStore).then(data => {
            this.DatosCondimentosFormasVenta = data;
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
            message: 'Error en Ingreso de Compras',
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
            FormaVentaId: this.DatosDetalleCarga[0].FormaVentaId,
            Totalidad: 1,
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
