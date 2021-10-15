import { NgModule } from '@angular/core';
import { IonicPageModule } from 'ionic-angular';
import { SharedComponentsModule } from '../../components/shared-components.module';
import { CashRegisterPage } from './cash-register';


@NgModule({
    declarations: [CashRegisterPage],
    imports: [
      IonicPageModule.forChild(CashRegisterPage),
      SharedComponentsModule,
    ],
  })
  export class CashRegisterPageModule {}