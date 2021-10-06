import { NgModule } from '@angular/core';
import {
  MatButtonModule,
  MatFormFieldModule,
  MatTableModule,
} from '@angular/material';
import { IonicModule } from 'ionic-angular';
import { SharedComponentsModule } from '../shared-components.module';
import { CashReportsComponent } from './cashReports';

@NgModule({
  declarations: [CashReportsComponent],
  imports: [
    IonicModule,
    MatButtonModule,
    MatFormFieldModule,
    MatTableModule,
    SharedComponentsModule,
  ],
  exports: [CashReportsComponent],
})
export class CashReportsComponentModule {}