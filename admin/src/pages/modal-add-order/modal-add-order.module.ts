import { NgModule } from '@angular/core';
import { IonicPageModule } from 'ionic-angular';
import { SharedComponentsModule } from '../../components/shared-components.module';
import { ModalAddOrderPage } from './modal-add-order';

@NgModule({
  declarations: [ModalAddOrderPage],
  imports: [
    IonicPageModule.forChild(ModalAddOrderPage),
    SharedComponentsModule,
  ],
})
export class ModalAddOrderPageModule {}
