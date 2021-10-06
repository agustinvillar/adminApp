import { Component } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { IonicPage, NavController, NavParams, ToastController } from 'ionic-angular';
import { ADMIN_PAGES } from '../../../providers/pages';
import { IIngredients } from '../../../service/ingredients/ingredients.interface';
import { IngredientsService } from '../../../service/ingredients/ingredients.service';

@IonicPage()
@Component({
    selector: 'page-ingredientsview',
    templateUrl: 'ingredientsview.html',
})

export class IngredientsviewPage {
    mForma: FormGroup;
    submitted = false;
    mCondimentosSelect: IIngredients;
    nombrevalidator: boolean;
    constructor(
        public navParams: NavParams,
        private formBuilder: FormBuilder,
        private service: IngredientsService,
        private toastr: ToastController,
        public nav: NavController,
    ) {
        this.mForma = this.generarFormulario();
        this.CondimentosById();
        this.nombrevalidator = false;
    }

    CondimentosById() {
        let categoryParam = this.navParams.get('Datos');
        this.mForma.setValue({
            Nombre: categoryParam.Nombre,
            Descripcion: categoryParam.Descripcion,
            CreatedAt: categoryParam.CreatedAt,
            StoreId: categoryParam.CreatedAt,
            CondimentoId: categoryParam.CondimentoId
        });
    }


    generarFormulario() {
        return this.formBuilder.group({
            CondimentoId: [''],
            Nombre: [''],
            Descripcion: [''],
            CreatedAt: [''],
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
            this.mCondimentosSelect = this.mForma.value as IIngredients;
            this.actualizar();
        }
    }


    actualizar() {
        this.mCondimentosSelect.StoreId = 26;
        this.mCondimentosSelect.CreatedAt = '2021-02-24';
        this.service.Update(this.mCondimentosSelect).then(data => {
            this.nav.push(ADMIN_PAGES.INGREDIENTES_PAGE);
            this.presentToast();
        }).catch(error => {
            this.presentToastError();
        });
    }


    presentToast() {
        let toast = this.toastr.create({
            message: 'Ingrediente Actualizado Exitosamente',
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
            message: 'Error en Ingredientes',
            duration: 3000,
            position: 'top'
        });

        toast.onDidDismiss(() => {
            console.log('Dismissed toast');
        });

        toast.present();
    }
}
