import { NgModule } from '@angular/core';
import { IonicPageModule } from 'ionic-angular';
import { IonicSelectableModule } from 'ionic-selectable';
import { SharedComponentsModule } from '../../components/shared-components.module';
import { ModalAdministrateTablePage } from './modal-administrate-table';

@NgModule({
  declarations: [ModalAdministrateTablePage],
  imports: [
    IonicPageModule.forChild(ModalAdministrateTablePage),
    IonicSelectableModule,
    SharedComponentsModule,
  ],
})
export class ModalAdministrateTableModule {}