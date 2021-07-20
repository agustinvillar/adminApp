import { NgModule } from '@angular/core';
import { IonicPageModule } from 'ionic-angular';
import { AddDiscountsComponentModule } from '../../components/add-discounts/add-discounts.module';
import { ModalDiscountsPage } from './modal-discounts';

@NgModule({
  declarations: [ModalDiscountsPage],
  imports: [
    IonicPageModule.forChild(ModalDiscountsPage),
    AddDiscountsComponentModule,
  ],
})
export class ModalDiscountsModule {}