import { NgModule } from '@angular/core';
import { IonicPageModule } from 'ionic-angular';
import { SharedComponentsModule } from '../../components/shared-components.module';
import { CashHistoricsPage } from './cash-historics';

@NgModule({
  declarations: [
    CashHistoricsPage,
  ],
  imports: [
    IonicPageModule.forChild(CashHistoricsPage),
    SharedComponentsModule,
  ],
})
export class CashHistoricsPageModule {}
