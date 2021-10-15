import { NgModule } from '@angular/core';
import { IonicPageModule } from 'ionic-angular';
import { SharedComponentsModule } from '../../components/shared-components.module';
import { ModalManualTablePage } from './modal-manual-table';

@NgModule({
  declarations: [ModalManualTablePage],
  imports: [
    IonicPageModule.forChild(ModalManualTablePage),
    SharedComponentsModule,
  ],
})
export class ModalManualTableModule {}