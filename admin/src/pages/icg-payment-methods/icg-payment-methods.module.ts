import { NgModule } from '@angular/core';
import { IonicPageModule } from 'ionic-angular';
import { IcgPaymentMethodsPage } from './icg-payment-methods';

@NgModule({
  declarations: [
    IcgPaymentMethodsPage,
  ],
  imports: [
    IonicPageModule.forChild(IcgPaymentMethodsPage),
  ],
})
export class IcgPaymentMethodsPageModule {}
