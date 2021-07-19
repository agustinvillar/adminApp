import { NgModule } from '@angular/core';
import { IonicPageModule } from 'ionic-angular';
import { SharedComponentsModule } from '../../components/shared-components.module';
import { AdminOrderBillPage } from './admin-order-bill';

@NgModule({
  declarations: [
    AdminOrderBillPage,
  ],
  imports: [
    IonicPageModule.forChild(AdminOrderBillPage),
    SharedComponentsModule,
  ],
})
export class AdminOrderBillPageModule {}
