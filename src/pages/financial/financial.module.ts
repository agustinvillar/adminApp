import { NgModule } from '@angular/core';
import { IonicPageModule } from 'ionic-angular';
import { FinancialComponentModule } from '../../components/financial/financial.module';
import { SharedComponentsModule } from '../../components/shared-components.module';
import { FinancialPage } from './financial';

@NgModule({
  declarations: [FinancialPage],
  imports: [
    IonicPageModule.forChild(FinancialPage),
    FinancialComponentModule,
    SharedComponentsModule,
  ],
})
export class FinancialPageModule {}
