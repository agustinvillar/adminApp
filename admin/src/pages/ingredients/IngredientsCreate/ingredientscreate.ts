import { Component } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { IonicPage, NavController, ToastController } from 'ionic-angular';
import { ADMIN_PAGES } from '../../../providers/pages';
import { StoreProvider } from '../../../providers/store/store';
import { IIngredients, Ingredients } from '../../../service/ingredients/ingredients.interface';
import { IngredientsService } from '../../../service/ingredients/ingredients.service';

@IonicPage()
@Component({
    selector: 'page-ingredietnscreate',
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
            this.presentToast('Ingrese un nombre');
            return;
        } else {
            this.mCondimentosSelect = this.mForma.value as IIngredients;
            this.mCondimentosSelect.StoreIdAux = this.idStore;
            this.service.New(this.mCondimentosSelect).then(() => {
                this.nav.push(ADMIN_PAGES.INGREDIENTES_PAGE);
                this.presentToast('Ingrediente agregado');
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
