import { NgModule } from '@angular/core';
import { IonicPageModule } from 'ionic-angular';
import { IonicSelectableModule } from 'ionic-selectable';
import { DragulaModule, DragulaService } from 'ng2-dragula';
import { ModalMenuMappingPage } from './modal-menu-mapping';

@NgModule({
  declarations: [ModalMenuMappingPage],
  imports: [
    IonicPageModule.forChild(ModalMenuMappingPage),
    DragulaModule,
    IonicSelectableModule,
  ],
  providers: [DragulaService],
})
export class ModalMenuMappingPageModule {}
