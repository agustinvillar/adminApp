import { NgModule } from '@angular/core';
import { IonicModule } from 'ionic-angular';
import { PipesModule } from '../pipes/pipes.module';
import { AdminCustomerFormComponentModule } from './adminCustomerForm/adminCustomerForm.module';
import { AdminInvoiceFormComponentModule } from './adminInvoiceForm/adminInvoiceForm.module';
import { AdminPaymentFormComponentModule } from './adminPaymentForm/adminPaymentForm.module';
import { CartComponent } from './cart/cart';
import { HeaderComponentModule } from './header/header.module';
import { MatInputHourComponentModule } from './mat-input-hour/mat-input-hour.module';

@NgModule({
  declarations: [
    CartComponent,
  ],
  imports: [IonicModule, PipesModule, HeaderComponentModule, AdminCustomerFormComponentModule,MatInputHourComponentModule,
    AdminInvoiceFormComponentModule, AdminPaymentFormComponentModule],
  exports: [
    HeaderComponentModule, 
    PipesModule, 
    AdminCustomerFormComponentModule, 
    AdminInvoiceFormComponentModule, 
    AdminPaymentFormComponentModule,, 
    CartComponent,
    MatInputHourComponentModule,
  ],
})
export class SharedComponentsModule {}
