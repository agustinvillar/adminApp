import { NgModule } from '@angular/core';
import { IonicPageModule } from 'ionic-angular';
import { ModalSeeCategoriesPage } from './modal-see-categories';
import { SharedComponentsModule } from "../../components/shared-components.module";

@NgModule({
  declarations: [ModalSeeCategoriesPage],
  imports: [IonicPageModule.forChild(ModalSeeCategoriesPage),
    SharedComponentsModule],
})
export class ModalSeeCategoriesModule {}