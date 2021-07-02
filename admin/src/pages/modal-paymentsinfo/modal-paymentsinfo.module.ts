import { NgModule } from '@angular/core';
import { MatButtonModule, MatTableModule } from '@angular/material';
import { IonicModule, IonicPageModule } from 'ionic-angular';
import { ModalPaymentsinfoPage } from './modal-paymentsinfo';

@NgModule({
  declarations: [ModalPaymentsinfoPage],
  imports: [
    IonicModule,
    IonicPageModule.forChild(ModalPaymentsinfoPage),
    MatButtonModule,
    MatTableModule,
  ],
  exports: [ModalPaymentsinfoPage],
})
export class ModalPaymentsinfoPageModule {}
