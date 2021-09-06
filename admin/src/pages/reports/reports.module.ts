import { NgModule } from '@angular/core';
import { MatButtonModule, MatTableModule } from '@angular/material';
import { IonicPageModule } from 'ionic-angular';
import { SharedComponentsModule } from '../../components/shared-components.module';
import { ModalPaymentsinfoPageModule } from '../modal-paymentsinfo/modal-paymentsinfo.module';
import { ReportsPage } from './reports';

@NgModule({
  declarations: [ReportsPage],
  imports: [
    IonicPageModule.forChild(ReportsPage),
    MatButtonModule,
    MatTableModule,
    ModalPaymentsinfoPageModule,
    SharedComponentsModule,
  ],
})
export class ReportsPageModule {}
