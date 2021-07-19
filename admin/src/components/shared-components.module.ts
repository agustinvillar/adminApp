import { NgModule } from '@angular/core';
import { IonicModule } from 'ionic-angular';
import { PipesModule } from '../pipes/pipes.module';
import { AdminCustomerFormComponent } from './adminCustomerForm/adminCustomerForm';
import { AdminInvoiceFormComponent } from './adminInvoiceForm/adminInvoiceForm';
import { AdminPaymentFormComponent } from './adminPaymentForm/adminPaymentForm';
import { AdminSettingsComponent } from './adminSettings/adminSettings';
import { CartComponent } from './cart/cart';
import { CashReportsComponent } from './cashReports/cashReports';
import { FinancialComponent } from './financial/financial';
import { HeaderComponent } from './header/header';
import { OnlineSettingsComponent } from './onlineSettings/onlineSettings';

@NgModule({
  declarations: [HeaderComponent],
  imports: [IonicModule, PipesModule],
  exports: [
    HeaderComponent, 
    PipesModule, 
    AdminCustomerFormComponent, 
    AdminInvoiceFormComponent, 
    AdminPaymentFormComponent, 
    CartComponent,
  ],
})
export class SharedComponentsModule {}
