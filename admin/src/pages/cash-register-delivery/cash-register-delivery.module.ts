import { NgModule } from '@angular/core';
import { IonicPageModule } from 'ionic-angular';
import { CashReportsComponentModule } from '../../components/cashReports/cashReports.module';
import { SharedComponentsModule } from '../../components/shared-components.module';
import { CashRegisterDeliveryPage } from './cash-register-delivery';

@NgModule({
  declarations: [
    CashRegisterDeliveryPage,
  ],
  imports: [
    IonicPageModule.forChild(CashRegisterDeliveryPage),
    SharedComponentsModule,
    CashReportsComponentModule,
  ],
})
export class CashRegisterDeliveryPageModule {}
