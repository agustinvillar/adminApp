import { NgModule } from '@angular/core';
import { IonicPageModule } from 'ionic-angular';
import { ModalEmittedInvoicePage } from './modal-emitted-invoice';

@NgModule({
  declarations: [ModalEmittedInvoicePage],
  imports: [IonicPageModule.forChild(ModalEmittedInvoicePage)],
})
export class ModalEmittedInvoiceModule {}