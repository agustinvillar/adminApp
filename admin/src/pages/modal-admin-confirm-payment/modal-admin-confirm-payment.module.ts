import { NgModule } from '@angular/core';
import { IonicPageModule } from 'ionic-angular';
import { SharedComponentsModule } from '../../components/shared-components.module';
import { ModalAdminConfirmPaymentPage } from './modal-admin-confirm-payment';

@NgModule({
  declarations: [ModalAdminConfirmPaymentPage],
  imports: [
    IonicPageModule.forChild(ModalAdminConfirmPaymentPage),
    SharedComponentsModule,
  ],
})
export class ModalAdminConfirmPaymentModule {}