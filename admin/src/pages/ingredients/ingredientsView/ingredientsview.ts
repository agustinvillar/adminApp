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

        this.nombrevalidator = false;
        let categoryParam = this.navParams.get('Datos');
        this.mForma = this.formBuilder.group({
            CondimentoId: [categoryParam.CondimentoId],
            Nombre: [categoryParam.Nombre],
            Descripcion: [categoryParam.Descripcion],
            CreatedAt: [categoryParam.CreatedAt],
            StoreId: [categoryParam.StoreId],
        });
    }

    onSubmit() {
        if (this.mForma.value.Nombre === "") {
            this.presentToast('Ingrese un nombre');
            return;
        } else {
            this.mCondimentosSelect = this.mForma.value as IIngredients;
            this.mCondimentosSelect.StoreId = 26;
            this.mCondimentosSelect.CreatedAt = '2021-02-24';
            this.service.Update(this.mCondimentosSelect).then(() => {
                this.nav.push(ADMIN_PAGES.INGREDIENTES_PAGE);
                this.presentToast('Ingrediente actualizado');
            }).catch(() => {
                this.presentToast('Error en Ingredientes');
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
