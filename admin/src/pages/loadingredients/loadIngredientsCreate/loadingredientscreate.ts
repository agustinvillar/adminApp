import { Component } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { Events, IonicPage, NavController, ToastController } from 'ionic-angular';
import * as Enums from '../../../app/enums';
import { ADMIN_PAGES } from '../../../providers/pages';
import { StoreProvider } from '../../../providers/store/store';
import { FormsService } from '../../../service/forms/forms.service';
import { ILoadDetailForm } from '../../../service/loadDetail/loaddetail.interface';
import { LoadDetailService } from '../../../service/loadDetail/loaddetail.service';
import { ILoadIngredients, LoadIngredients } from '../../../service/LoadIngredients/loadingredients.interface';

@IonicPage()
@Component({
    selector: 'page-loadingredientscreate',
    templateUrl: 'loadingredientscreate.html',
})

export class LoadingredientscreatePage {

    submitted = false;
    mForma: FormGroup;
    mCargaCondimentosSelect: ILoadIngredients;
    DatosCondimentosFormasVenta: any;
    mMedidascondimentos: any;
    idStore: any
    extraTab: Enums.extraTab;
    customExtrasTA: ILoadDetailForm[];
    nombrevalidator: boolean;
    descripcionvalidator: boolean;
    validaterdatallecarga: boolean;

    constructor(
        private formBuilder: FormBuilder,
        private servicecargadetalles: LoadDetailService,
        private toastr: ToastController,
        public storeProvider: StoreProvider,
        private serviceCoFormas: FormsService,
        public events: Events,
        public nav: NavController
    ) {
        this.nombrevalidator = false;
        this.descripcionvalidator = false;
        this.validaterdatallecarga = false;
        this.idStore = this.storeProvider.getCurrent().id;
        this.getAllCondimentosFormas();
        this.customExtrasTA = [];
        this.mCargaCondimentosSelect = LoadIngredients.empy();
        this.mForma = this.generarFormulario();
        this.mMedidascondimentos = [];
    }

    generarFormulario() {
        return this.formBuilder.group({
            Nombre: [''],
            Descripcion: [''],
            Estado: ['Activo']
        });
    }

  onSubmit() {

        if (this.mForma.value.Nombre === "") {
            this.nombrevalidator = true;
            return;
        } if (this.customExtrasTA.length === 0) {
            this.presentToast('Debe Agregar Condimentos');
            return;
        }
        else {
            this.nombrevalidator = false;
            this.validaterdatallecarga = false;
            this.customExtrasTA.forEach(p => {
                if (p.Totalidad <= 0) {
                    this.validaterdatallecarga = true;
                }
            });

            if (this.validaterdatallecarga) {
                this.presentToast('Existe un condimento sin datos o tiene datos en negativo');
                return;
            }
        }

        this.submitted = true;

        if (this.mForma.invalid) {
            return;
        } else {
            this.mCargaCondimentosSelect = this.mForma.value as ILoadIngredients;
            this.Guardar();
        }
    }

    getAllCondimentosFormas() {
        this.serviceCoFormas.FormaVentCondimentos(this.idStore).then(data => {
            this.DatosCondimentosFormasVenta = data;
        }).catch(error => {
            this.presentToast('Error en Ingreso de Compras');
        });
    }

    Guardar() {
        this.mCargaCondimentosSelect.StoreId = this.idStore
        const body = {
            Nombre: this.mCargaCondimentosSelect.Nombre,
            Descripcion: this.mCargaCondimentosSelect.Descripcion,
            Estado: this.mCargaCondimentosSelect.Estado,
            StoreIdAux: this.mCargaCondimentosSelect.StoreId,
            DetalleCargaCondimentos: this.customExtrasTA
        };
        this.servicecargadetalles.New2(body).then(data => {
            this.nav.push(ADMIN_PAGES.LOAD_INGREDIENTS);
            this.presentToast('Ingreso de Compras Guardado Exitosamente');
        }).catch(error => {
            this.presentToast('Error en Ingreso de Compras');
        });
    }

    presentToast( text: string) {
        let toast = this.toastr.create({
            message: text,
            duration: 3000,
            position: 'top'
        });
        toast.onDidDismiss(() => {});
        toast.present();
    }

    addOption() {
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
