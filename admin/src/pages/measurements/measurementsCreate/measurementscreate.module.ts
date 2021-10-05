import { NgModule } from '@angular/core';
import { IonicPageModule } from 'ionic-angular';
import { SharedComponentsModule } from '../../../components/shared-components.module';
import { MeasurementscreatePage } from './measurementscreate';

@NgModule({
  declarations: [MeasurementscreatePage],
  imports: [IonicPageModule.forChild(MeasurementscreatePage), SharedComponentsModule],
})
export class MeasurementsCreatePagePageModule {}
