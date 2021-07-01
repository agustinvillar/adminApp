import { NgModule } from '@angular/core';
import { MatTableModule } from '@angular/material';
import { IonicModule, IonicPageModule } from 'ionic-angular';
import { SharedComponentsModule } from '../../components/shared-components.module';
import { ModalPaymentsinfoPage } from './modal-paymentsinfo';

@NgModule({
  declarations: [ModalPaymentsinfoPage],
  imports: [
    IonicModule,
    IonicPageModule.forChild(ModalPaymentsinfoPage),
    MatTableModule,
    SharedComponentsModule,
  ],
  exports: [ModalPaymentsinfoPage],
})
export class ModalPaymentsinfoPageModule {}
