import { NgModule } from '@angular/core';
import { MatButtonModule, MatTableModule } from '@angular/material';
import { IonicPageModule } from 'ionic-angular';
import { SharedComponentsModule } from '../../components/shared-components.module';
import { PaymentsInvoicePage } from './payments-invoice';

@NgModule({
  declarations: [PaymentsInvoicePage],
  imports: [
    IonicPageModule.forChild(PaymentsInvoicePage),
    MatButtonModule,
    MatTableModule,
    SharedComponentsModule,
  ],
})
export class PaymentsInvoicePageModule {}
