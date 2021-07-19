import { NgModule } from '@angular/core';
import { IonicPageModule } from 'ionic-angular';
import { IonicSelectableModule } from 'ionic-selectable';
import { ModalAdministrateTablePage } from './modal-administrate-table';

@NgModule({
  declarations: [ModalAdministrateTablePage],
  imports: [
    IonicPageModule.forChild(ModalAdministrateTablePage),
    IonicSelectableModule,
  ],
})
export class ModalAdministrateTableModule {}