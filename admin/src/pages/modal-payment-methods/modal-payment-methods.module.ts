import { NgModule } from '@angular/core';
import { IonicPageModule } from 'ionic-angular';
import { ModalPaymentMethodsPage } from './modal-payment-methods';

@NgModule({
  declarations: [
    ModalPaymentMethodsPage,
  ],
  imports: [
    IonicPageModule.forChild(ModalPaymentMethodsPage),
  ],
})
export class ModalPaymentMethodsPageModule {}
