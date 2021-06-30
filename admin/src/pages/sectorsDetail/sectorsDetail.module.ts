import { NgModule } from '@angular/core';
import { IonicPageModule } from 'ionic-angular';
import { SharedComponentsModule } from '../../components/shared-components.module';
import { SectorsDetailPage } from './sectorsDetail';

@NgModule({
  declarations: [SectorsDetailPage],
  imports: [
    IonicPageModule.forChild(SectorsDetailPage),
    SharedComponentsModule,
  ],
})
export class SectorsDetailPageModule {}
