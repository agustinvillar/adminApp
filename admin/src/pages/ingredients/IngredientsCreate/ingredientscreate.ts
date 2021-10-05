import { Component } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { IonicPage, NavController, ToastController } from 'ionic-angular';
import { ADMIN_PAGES } from '../../../providers/pages';
import { StoreProvider } from '../../../providers/store/store';
import { IIngredients, Ingredients } from '../../../service/condimentos/ingredients.interface';
import { IngredientsService } from '../../../service/condimentos/ingredients.service';

@IonicPage()
@Component({
    selector: 'page-ingredientscreate',
    templateUrl: 'ingredientscreate.html',
})

export class IngredientscreatePage {
    submitted = false;
    mForma: FormGroup;
    mCondimentosSelect: IIngredients;
    idStore: any
    nombrevalidator: boolean;
    constructor(
        private formBuilder: FormBuilder,
        private service: IngredientsService,
        private toastr: ToastController,
        public nav: NavController,
        public storeProvider: StoreProvider,
    ) {
        this.idStore = this.storeProvider.getCurrent().id;
        this.mCondimentosSelect = Ingredients.empy();
        this.mForma = this.generarFormulario();
        this.nombrevalidator = false;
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
            this.mCondimentosSelect = this.mForma.value as IIngredients;
            this.guardar();
        }
    }

    guardar() {
        this.mCondimentosSelect.StoreIdAux = this.idStore;
        this.service.New(this.mCondimentosSelect).then(data => {
            this.nav.push(ADMIN_PAGES.INGREDIENTES_PAGE);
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
