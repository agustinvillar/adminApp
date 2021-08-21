import { NgModule } from '@angular/core';
import { IonicPageModule } from 'ionic-angular';
import { ModalTotalReportsPage } from './modal-total-reports';

@NgModule({
  declarations: [
    ModalTotalReportsPage,
  ],
  imports: [
    IonicPageModule.forChild(ModalTotalReportsPage),
  ],
})
export class ModalTotalReportsPageModule {}
