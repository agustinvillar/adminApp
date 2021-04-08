import { Component } from '@angular/core';
import {
    FormGroup,
    FormBuilder
} from '@angular/forms';
import { ToastController } from 'ionic-angular';
import { CargaCondimentos, ICargaCondimentos } from '../../../service/cargacondimentos/cargacondimentos.interface';
import { ICargaDetallesForm } from '../../../service/cargadetalles/cargadetalles.interface';
import { CondimentosService } from '../../../service/condimentos/condimentos.service';
import { CargaCondimentosPage } from '../cargacondimentos';
import { StoreProvider } from '../../../providers/store/store';
import * as Enums from '../../../app/enums';
import { Events } from 'ionic-angular';
import { CargaDetallesService } from '../../../service/cargadetalles/cargadetalles.service';
import { NavController } from 'ionic-angular';
import { FormasService } from '../../../service/formas/formas.service';
@Component({
    selector: 'page-cargacondimentoscreate',
    templateUrl: 'cargacondimentoscreate.html',
})

export class CargaCondimentoscreatePage {
    submitted = false;
    mForma: FormGroup;
    mCargaCondimentosSelect: ICargaCondimentos;
    DatosCondimentosFormasVenta: any;
    mMedidascondimentos: any;
    idStore: any
    extraTab: Enums.extraTab;
    customExtrasTA: ICargaDetallesForm[];
    nombrevalidator: boolean;
    descripcionvalidator: boolean;
    validaterdatallecarga: boolean;
    constructor(
        private formBuilder: FormBuilder,
        private servicecargadetalles: CargaDetallesService,
        private toastr: ToastController,
        public storeProvider: StoreProvider,
        private serviceCondimentos: CondimentosService,
        private serviceCoFormas: FormasService,
        public events: Events,
        public nav: NavController,

    ) {
        this.nombrevalidator = false;
        this.descripcionvalidator = false;
        this.validaterdatallecarga = false;
        this.idStore = this.storeProvider.getCurrent().id;
        this.getAllCondimentosFormas();
        this.customExtrasTA = [];
        this.mCargaCondimentosSelect = CargaCondimentos.empy();
        this.mForma = this.generarFormulario();
        this.mMedidascondimentos = [];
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

        } if (this.customExtrasTA.length === 0) {
            this.presentToastAgregarDetalle();
            return;
        }
        else {
            this.descripcionvalidator = false;
            this.nombrevalidator = false;
            this.validaterdatallecarga = false;
            this.customExtrasTA.forEach(p => {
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
            this.guardar2();
        }
    }

    getAllCondimentosFormas() {
        this.serviceCoFormas.FormaVentCondimentos().then(data => {
            this.DatosCondimentosFormasVenta = data;
            console.log('todos', this.DatosCondimentosFormasVenta)
        }).catch(error => {
            this.presentToastError();
        });
    }


    //aqui sera el onchange
    //     onChange(CondimentoId, numero) {
    //         console.log('parametro', CondimentoId)
    //         console.log('numero', numero)

    //         const text = selectBox.options[1].text;
    // const value = selectBox.options[1].value;

    //         // this.serviceCoFormas.AllMedidasCondimentos(CondimentoId).then(data => {
    //         //     /// this.mMedidascondimentos = data;
    //         //     var input = document.getElementById("Medida" + numero);

    //         //     input.setAttribute("1", "1");
    //         //     console.log('res', this.mMedidascondimentos)
    //         // }).catch(error => {
    //         //     this.presentToastError();
    //         // });
    //     }


    guardar2() {
        this.mCargaCondimentosSelect.StoreId = this.idStore
        const body = {
            Nombre: this.mCargaCondimentosSelect.Nombre,
            Descripcion: this.mCargaCondimentosSelect.Descripcion,
            Estado: this.mCargaCondimentosSelect.Estado,
            StoreIdAux: this.mCargaCondimentosSelect.StoreId,
            DetalleCargaCondimentos: this.customExtrasTA
        };
        this.servicecargadetalles.New2(body).then(data => {
            this.nav.push(CargaCondimentosPage);
            this.presentToast();
        }).catch(error => {
            this.presentToastError();
        });
    }

    presentToast() {
        let toast = this.toastr.create({
            message: 'Ingreso de Compras Guardado Exitosamente',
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
        console.log(1)
        let option = {
            FormaVentaId: undefined,
            Totalidad: 1,
        };

        this.customExtrasTA.push(option);
    }

    removeOption(index) {
        (this.customExtrasTA).splice(index, 1);
    }

}
