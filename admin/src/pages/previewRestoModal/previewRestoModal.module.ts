import { NgModule } from '@angular/core';
import { IonicPageModule } from 'ionic-angular';
import { SharedComponentsModule } from '../../components/shared-components.module';
import { PreviewRestoModalPage } from './previewRestoModal';

@NgModule({
  declarations: [PreviewRestoModalPage],
  imports: [
    IonicPageModule.forChild(PreviewRestoModalPage),
    SharedComponentsModule,
  ],
})
export class PreviewRestoModalPageModule {}
