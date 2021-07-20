import { NgModule } from '@angular/core';
import { IonicPageModule } from 'ionic-angular';
import { SharedComponentsModule } from '../../components/shared-components.module';
import { ModalEmittedInvoicePage } from './modal-emitted-invoice';

@NgModule({
  declarations: [ModalEmittedInvoicePage],
  imports: [
    IonicPageModule.forChild(ModalEmittedInvoicePage),
    SharedComponentsModule,
  ],
})
export class ModalEmittedInvoiceModule {}