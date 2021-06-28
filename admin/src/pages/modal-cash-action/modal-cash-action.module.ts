import { NgModule } from '@angular/core';
import { IonicPageModule } from 'ionic-angular';
import { ModalCashActionPage } from './modal-cash-action';

@NgModule({
  declarations: [
    ModalCashActionPage,
  ],
  imports: [
    IonicPageModule.forChild(ModalCashActionPage),
  ],
})
export class ModalCashActionPageModule {}
