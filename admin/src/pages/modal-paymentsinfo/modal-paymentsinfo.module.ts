import { NgModule } from '@angular/core';
import { MatTableModule } from '@angular/material';
import { IonicModule, IonicPageModule } from 'ionic-angular';
import { ModalPaymentsinfoPage } from './modal-paymentsinfo';

@NgModule({
  declarations: [ModalPaymentsinfoPage],
  imports: [
    IonicModule,
    IonicPageModule.forChild(ModalPaymentsinfoPage),
    MatTableModule,
  ],
  exports: [ModalPaymentsinfoPage],
})
export class ModalPaymentsinfoPageModule {}
