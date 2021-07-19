import { NgModule } from '@angular/core';
import { IonicPageModule } from 'ionic-angular';
import { ModalAddOrderPage } from './modal-add-order';

@NgModule({
  declarations: [ModalAddOrderPage],
  imports: [IonicPageModule.forChild(ModalAddOrderPage)],
})
export class ModalAddOrderPageModule {}
