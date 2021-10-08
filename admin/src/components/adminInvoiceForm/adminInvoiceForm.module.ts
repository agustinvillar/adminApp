import { NgModule } from '@angular/core';
import {
  MatButtonModule,
  MatDatepickerModule,
  MatFormFieldModule,
  MatInputModule,
  MatProgressBarModule,
  MatSelectModule,
  MatSlideToggleModule,
} from '@angular/material';
import { IonicModule } from 'ionic-angular';
import { AdminInvoiceFormComponent } from './adminInvoiceForm';

@NgModule({
  declarations: [AdminInvoiceFormComponent],
  imports: [
    IonicModule,
    MatButtonModule,
    MatDatepickerModule,
    MatFormFieldModule,
    MatInputModule,
    MatProgressBarModule,
    MatSelectModule,
    MatSlideToggleModule,
  ],
  exports: [AdminInvoiceFormComponent],
})
export class AdminInvoiceFormComponentModule {}