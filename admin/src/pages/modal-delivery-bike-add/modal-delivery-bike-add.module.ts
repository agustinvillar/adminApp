import { NgModule } from '@angular/core';
import { MatInputModule } from '@angular/material';
import { IonicPageModule } from 'ionic-angular';
import { ModalDeliveryBikeAddPage } from './modal-delivery-bike-add';

@NgModule({
  declarations: [ModalDeliveryBikeAddPage],
  imports: [
    IonicPageModule.forChild(ModalDeliveryBikeAddPage),
    MatInputModule,
  ],
})
export class ModalDeliveryBikeAddModule {}