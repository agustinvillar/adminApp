import { NgModule } from '@angular/core';
import { IonicPageModule } from 'ionic-angular';
import { SharedComponentsModule } from '../../components/shared-components.module';
import { SectorsPage } from './sectors';

@NgModule({
  declarations: [SectorsPage],
  imports: [IonicPageModule.forChild(SectorsPage), SharedComponentsModule],
})
export class SectorsPageModule {}
