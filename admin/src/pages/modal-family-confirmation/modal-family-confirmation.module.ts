import { NgModule } from '@angular/core';
import { IonicPageModule } from 'ionic-angular';
import { SharedComponentsModule } from '../../components/shared-components.module';
import { ModalFamilyConfirmationPage } from './modal-family-confirmation';

@NgModule({
  declarations: [ModalFamilyConfirmationPage],
  imports: [
    IonicPageModule.forChild(ModalFamilyConfirmationPage),
    SharedComponentsModule,
  ],
})
export class ModalFamilyConfirmationPageModule {}
