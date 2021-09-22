import { NgModule } from '@angular/core';
import { IonicPageModule } from 'ionic-angular';
import { CashReportsComponentModule } from '../../components/cashReports/cashReports.module';
import { SharedComponentsModule } from '../../components/shared-components.module';
import { CloseCashRegisterPage } from './close-cash-register';

@NgModule({
  declarations: [CloseCashRegisterPage],
  imports: [
    IonicPageModule.forChild(CloseCashRegisterPage),
    SharedComponentsModule,
    CashReportsComponentModule,
  ],
})
export class CloseCashRegisterPageModule {}