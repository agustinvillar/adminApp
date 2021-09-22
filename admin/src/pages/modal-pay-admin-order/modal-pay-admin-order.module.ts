import { NgModule } from '@angular/core';
import { IonicPageModule } from 'ionic-angular';
import { AddDiscountsComponentModule } from '../../components/add-discounts/add-discounts.module';
import { SharedComponentsModule } from '../../components/shared-components.module';
import { ModalPayAdminOrderPage } from './modal-pay-admin-order';

@NgModule({
  declarations: [ModalPayAdminOrderPage],
  imports: [
    IonicPageModule.forChild(ModalPayAdminOrderPage),
    SharedComponentsModule,
  ],
})
export class ModalPayAdminOrderPageModule {}