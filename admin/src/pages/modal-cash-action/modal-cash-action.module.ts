import { NgModule } from '@angular/core';
import { IonicPageModule } from 'ionic-angular';
import { IonicSelectableModule } from 'ionic-selectable';
import { ModalCashActionPage } from './modal-cash-action';

@NgModule({
  declarations: [
    ModalCashActionPage,
  ],
  imports: [
    IonicPageModule.forChild(ModalCashActionPage),
    IonicSelectableModule,
  ],
})
export class ModalCashActionPageModule {}
