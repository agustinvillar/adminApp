import { NgModule } from '@angular/core';
import { IonicPageModule } from 'ionic-angular';
import { AdminOrderBillPage } from './admin-order-bill';

@NgModule({
  declarations: [
    AdminOrderBillPage,
  ],
  imports: [
    IonicPageModule.forChild(AdminOrderBillPage),
  ],
})
export class AdminOrderBillPageModule {}
