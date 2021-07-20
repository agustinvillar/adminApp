import { NgModule } from '@angular/core';
import { IonicModule } from 'ionic-angular';
import { PipesModule } from '../pipes/pipes.module';
import { AdminCustomerFormComponentModule } from './adminCustomerForm/adminCustomerForm.module';
import { AdminInvoiceFormComponent } from './adminInvoiceForm/adminInvoiceForm';
import { AdminPaymentFormComponent } from './adminPaymentForm/adminPaymentForm';
import { CartComponent } from './cart/cart';
import { HeaderComponentModule } from './header/header.module';
import { MatInputHourComponent } from './mat-input-hour/mat-input-hour';
import { MatInputHourComponentModule } from './mat-input-hour/mat-input-hour.module';

@NgModule({
  declarations: [
    AdminInvoiceFormComponent, 
    AdminPaymentFormComponent, 
    CartComponent,
  ],
  imports: [IonicModule, PipesModule, HeaderComponentModule, AdminCustomerFormComponentModule,MatInputHourComponentModule],
  exports: [
    HeaderComponentModule, 
    PipesModule, 
    AdminCustomerFormComponentModule, 
    AdminInvoiceFormComponent, 
    AdminPaymentFormComponent, 
    CartComponent,
    MatInputHourComponentModule,
  ],
})
export class SharedComponentsModule {}
