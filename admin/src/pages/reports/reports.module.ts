import { NgModule } from '@angular/core';
import { MatTableModule } from '@angular/material';
import { IonicPageModule } from 'ionic-angular';
import { SharedComponentsModule } from '../../components/shared-components.module';
import { ModalPaymentsinfoPageModule } from '../modal-paymentsinfo/modal-paymentsinfo.module';
import { ReportsPage } from './reports';

@NgModule({
  declarations: [ReportsPage],
  imports: [
    IonicPageModule.forChild(ReportsPage),
    ModalPaymentsinfoPageModule,
    MatTableModule,
    SharedComponentsModule,
  ],
})
export class ReportsPageModule {}
