import { NgModule } from '@angular/core';
import {
  MatButtonModule,
  MatDatepickerModule,
  MatFormFieldModule,
  MatInputModule,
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
    MatButtonModule,
    MatDatepickerModule,
    MatFormFieldModule,
    MatInputModule,
    MatProgressBarModule,
    MatTableModule,
    MatTooltipModule,
    SharedComponentsModule,
  ],
})
export class RefundsPageModule {}
