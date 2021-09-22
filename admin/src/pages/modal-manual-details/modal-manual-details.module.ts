import { NgModule } from '@angular/core';
import { IonicPageModule } from 'ionic-angular';
import { SharedComponentsModule } from '../../components/shared-components.module';
import { ModalManualDetailsPage } from './modal-manual-details';

@NgModule({
  declarations: [ModalManualDetailsPage],
  imports: [
    IonicPageModule.forChild(ModalManualDetailsPage),
    SharedComponentsModule,
  ],
})
export class ModalManualDetailsModule {}