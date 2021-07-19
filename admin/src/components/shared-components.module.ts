import { NgModule } from '@angular/core';
import { IonicModule } from 'ionic-angular';
import { PipesModule } from '../pipes/pipes.module';
import { AdminCustomerFormComponentModule } from './adminCustomerForm/adminCustomerForm.module';
import { AdminInvoiceFormComponent } from './adminInvoiceForm/adminInvoiceForm';
import { AdminPaymentFormComponent } from './adminPaymentForm/adminPaymentForm';
import { CartComponent } from './cart/cart';
import { HeaderComponentModule } from './header/header.module';

@NgModule({
  declarations: [
    AdminInvoiceFormComponent, 
    AdminPaymentFormComponent, 
    CartComponent,
  ],
  imports: [IonicModule, PipesModule, HeaderComponentModule, AdminCustomerFormComponentModule],
  exports: [
    HeaderComponentModule, 
    PipesModule, 
    AdminCustomerFormComponentModule, 
    AdminInvoiceFormComponent, 
    AdminPaymentFormComponent, 
    CartComponent,
  ],
})
export class SharedComponentsModule {}
