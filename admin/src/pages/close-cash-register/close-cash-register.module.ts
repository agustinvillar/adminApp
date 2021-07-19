import { NgModule } from '@angular/core';
import { IonicPageModule } from 'ionic-angular';
import { CashReportsComponent } from '../../components/cashReports/cashReports';
import { SharedComponentsModule } from '../../components/shared-components.module';
import { CloseCashRegisterPage } from './close-cash-register';

@NgModule({
  declarations: [CloseCashRegisterPage],
  imports: [
    IonicPageModule.forChild(CloseCashRegisterPage),
    SharedComponentsModule,
    CashReportsComponent,
  ],
})
export class CloseCashRegisterModule {}