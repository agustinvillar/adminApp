import { NgModule } from '@angular/core';
import { IonicPageModule } from 'ionic-angular';
import { AddDiscountsComponentModule } from '../../components/add-discounts/add-discounts.module';
import { SharedComponentsModule } from '../../components/shared-components.module';
import { AdminOrderBillPage } from './admin-order-bill';

@NgModule({
  declarations: [
    AdminOrderBillPage,
  ],
  imports: [
    IonicPageModule.forChild(AdminOrderBillPage),
    SharedComponentsModule,
    AddDiscountsComponentModule,
  ],
})
export class AdminOrderBillPageModule {}
