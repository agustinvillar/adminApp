import { NgModule } from '@angular/core';
import {
  MatButtonModule,
  MatDatepickerModule,
  MatFormFieldModule,
  MatInputModule,
  MatProgressBarModule,
  MatTableModule,
} from '@angular/material';
import { IonicModule } from 'ionic-angular';
import { SharedComponentsModule } from '../shared-components.module';
import { FinancialComponent } from './financial';

@NgModule({
  declarations: [FinancialComponent],
  imports: [
    IonicModule,
    MatButtonModule,
    MatDatepickerModule,
    MatFormFieldModule,
    MatInputModule,
    MatProgressBarModule,
    MatTableModule,
    SharedComponentsModule,
  ],
  exports: [FinancialComponent],
})
export class FinancialComponentModule {}
