import { NgModule } from '@angular/core';
import { IonicPageModule } from 'ionic-angular';
import { SharedComponentsModule } from '../../components/shared-components.module';
import { AdminOrderPayPage } from './adminOrderPay';

@NgModule({
  declarations: [AdminOrderPayPage],
  imports: [
    IonicPageModule.forChild(AdminOrderPayPage),
    SharedComponentsModule,
  ],
})
export class AdminOrderPayModule {}