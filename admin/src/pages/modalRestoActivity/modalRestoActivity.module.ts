import { NgModule } from '@angular/core';
import { IonicPageModule } from 'ionic-angular';
import { SharedComponentsModule } from '../../components/shared-components.module';
import { ModalRestoActivityPage } from './modalRestoActivity';

@NgModule({
  declarations: [ModalRestoActivityPage],
  imports: [
    IonicPageModule.forChild(ModalRestoActivityPage),
    SharedComponentsModule,
  ],
})
export class ModalRestoActivityPageModule {}
