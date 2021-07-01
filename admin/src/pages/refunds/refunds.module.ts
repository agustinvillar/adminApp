import { NgModule } from '@angular/core';
import {
  MatDatepickerModule,
  MatFormFieldModule,
  MatProgressBarModule,
  MatTableModule,
  MatTooltipModule,
} from '@angular/material';
import { IonicPageModule } from 'ionic-angular';
import { SharedComponentsModule } from '../../components/shared-components.module';
import { RefundsPage } from './refunds';

@NgModule({
  declarations: [RefundsPage],
  imports: [
    IonicPageModule.forChild(RefundsPage),
    MatDatepickerModule,
    MatFormFieldModule,
    MatProgressBarModule,
    MatTableModule,
    MatTooltipModule,
    SharedComponentsModule,
  ],
})
export class RefundsPageModule {}
